import { app } from "../config/firebase.js"
import { getAuth } from "firebase-admin/auth"
import User from "../models/user.model.js"
import redis from "../../../shared/redis/redis.js"
import crypto from "crypto";

export const login = async(req, res) => {
    try {
        const {token} = req.body
        const decoded = await getAuth(app).verifyIdToken(token)
        let user = await User.findOne({
            firebaseUid: decoded.uid
        })

        if (!user) {
            user = await User.create({
                firebaseUid: decoded.uid,
                name: decoded.name,
                email: decoded.email,
                avatar: decoded.picture
            });
        } else {
            // Repair accounts created before credit defaults existed.
            let updated = false;

            if (user.plan == null) {
                user.plan = "free";
                updated = true;
            }

            if (user.credits == null) {
                user.credits = 100;
                updated = true;
            }

            if (user.totalCredits == null) {
                user.totalCredits = 100;
                updated = true;
            }

            if (updated) {
                await user.save();
            }
        }

        const sessionId = crypto.randomUUID()
        await redis.set(`user-session-${user._id}`,sessionId, "EX", 7*24*60*60)
        await redis.set(`session-${sessionId}`, JSON.stringify({
            userId: user._id.toString(),
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            plan: user.plan,
            credits: user.credits,
            totalCredits: user.totalCredits,
            planExpiresAt: user.planExpiresAt
        }), "EX", 7*24*60*60)

        res.cookie("session", sessionId, {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            maxAge: 7*24*60*60*1000
        })

        return res.status(200).json(user)

    } catch (error) {
         return res.status(500).json({
            message: `login error ${error}`
         })
    }
}

export const logOut = async (req, res)=>{
    try {
        const sessionId = req.cookies?.session
        await redis.del(`session-${sessionId}`) 

        res.clearCookie("session")

        return res.status(200).json({message: "logout successfully"})
    } catch (error) {
        return res.status(500).json({message: `logout error ${error}`})
    }
}


export const updateUserPayment = async (req, res) => {
    try {
        const { plan, credits, userId } = req.body;

        if (!userId || !plan || !Number.isFinite(credits) || credits <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment details"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Backfill missing fields for older accounts.
        if (user.credits == null) user.credits = 100;
        if (user.totalCredits == null) user.totalCredits = 100;

        user.plan = plan;
        user.credits += credits;
        user.totalCredits += credits;
        user.planExpiresAt = new Date(
            Date.now() + 30 * 24 * 60 * 60 * 1000
        );

        await user.save();

        // Update Redis only if a session exists.
        const sessionId = await redis.get(`user-session-${user._id}`);

        if (sessionId) {
            await redis.set(
                `session-${sessionId}`,
                JSON.stringify({
                    userId: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    avatar: user.avatar,
                    plan: user.plan,
                    credits: user.credits,
                    totalCredits: user.totalCredits,
                    planExpiresAt: user.planExpiresAt
                }),
                "EX",
                7 * 24 * 60 * 60
            );
        }

        return res.status(200).json({
            success: true,
            credits: user.credits,
            totalCredits: user.totalCredits
        });

    } catch (error) {
        console.error("Update user payment error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


const COST = {
  chat: 1,
  search: 5,
  coding: 10,
  pdf: 10,
  ppt: 10,
  image: 10
};

export const deductCredits = async (req, res) => {
  try {
    const { userId, agent } = req.body;

    if (!userId || !agent || !Object.hasOwn(COST, agent)) {
      return res.status(400).json({
        success: false,
        message: "Invalid userId or agent"
      });
    }

    const requiredCredits = COST[agent];

    // Atomically deduct only when sufficient credits exist.
    const user = await User.findOneAndUpdate(
      {
        _id: userId,
        credits: { $gte: requiredCredits }
      },
      {
        $inc: { credits: -requiredCredits }
      },
      { new: true }
    );

    if (!user) {
      const existingUser = await User.exists({ _id: userId });

      if (!existingUser) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }

      return res.status(400).json({
        success: false,
        message: "Not enough credits"
      });
    }

    // Keep Redis session data synchronized.
    const sessionId = await redis.get(`user-session-${user._id}`);

    if (sessionId) {
      await redis.set(
        `session-${sessionId}`,
        JSON.stringify({
          userId: user._id.toString(),
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          plan: user.plan,
          credits: user.credits,
          totalCredits: user.totalCredits,
          planExpiresAt: user.planExpiresAt
        }),
        "EX",
        7 * 24 * 60 * 60
      );
    }

    return res.status(200).json({
      success: true,
      credits: user.credits,
      deducted: requiredCredits
    });

  } catch (error) {
    console.error("Deduct credits error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};