'use server';

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateProfile(data: { name: string, username: string, phone: string, image: string }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }
    
    // Update the database
    await prisma.user.update({
      where: { id: session.user.id },
      data: { 
        name: data.name, 
        username: data.username, 
        phone: data.phone, 
        image: data.image || null 
      }
    });
    
    // Revalidate paths to force server components to re-render
    revalidatePath('/', 'layout');
    
    return { success: true };
  } catch (error: any) {
    console.error("Error updating profile:", error);
    return { success: false, error: error.message || "Failed to update profile" };
  }
}
