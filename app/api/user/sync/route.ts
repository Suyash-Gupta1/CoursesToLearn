import { db } from "@/db/drizzle";
import { eq } from "drizzle-orm";
import { users } from "@/db/schema/users";
import {auth,currentUser} from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(){
    try{
        const {userId}=await auth();
        const clerkUser=await currentUser();
        if(!userId || !clerkUser){
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
        }

        // check if the user already exists in your database
        const existingUser=await db.query.users.findFirst({
            where:eq(users.clerkId,userId),
        })

        const email=clerkUser.emailAddresses[0]?.emailAddress;
        const name=clerkUser.firstName
        ? `$(clerkUser.firstName} ${clerkUser.lastName || ""}`.trim()
        : clerkUser.username || "Bahubali";

        if(!existingUser){
            // create a new user in your database
            const newUser=await db.insert(users).values({
                clerkId:userId,
                email:email,
                name:name,
                username:clerkUser.username || `email?.split("@")[0] || "user_${Date.now()}"`,
                avatarUrl:clerkUser.imageUrl || "",
                points:0,
                level:1,
                currentStreak:0,
                longestStreak:0,
                lastActive:new Date(),
            })
            .returning();       

            return NextResponse.json({
                success:true,
                user:newUser[0],
                message:"User synced successfully",
            });
        }
        else{
            const[updatedUser]=await db.update(users).set({
                name:name,
                email:email,
                username:clerkUser.username || existingUser.username,
                avatarUrl:clerkUser.imageUrl || existingUser.avatarUrl,
                updatedAt:new Date(),
            })
            .where(eq(users.clerkId,userId))
            .returning();
            return NextResponse.json({
                success:true,
                user:updatedUser,
                message:"User updated successfully",
            });
        }


    }catch(error){
        console.log("Error syncing user data:", error);
        return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
    }
}