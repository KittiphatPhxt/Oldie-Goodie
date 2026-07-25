"use server"

import bcrypt from "bcryptjs"
import prisma from "@/lib/prisma"

export async function registerUser(formData: FormData) {
  const firstName = formData.get("firstName") as string
  const lastName = formData.get("lastName") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  
  if (!email || !password || !firstName) {
    return { error: "Missing required fields." }
  }

  const existingUser = await prisma.user.findUnique({
    where: { email }
  })

  if (existingUser) {
    return { error: "Email is already registered." }
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      firstName,
      lastName
    }
  })

  return { success: true }
}

export async function updateProfile(userId: string, formData: FormData) {
  const firstName = formData.get("firstName") as string
  const lastName = formData.get("lastName") as string
  const phone = formData.get("phone") as string
  const shippingAddress = formData.get("shippingAddress") as string

  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        firstName,
        lastName,
        phone,
        shippingAddress
      }
    })
    return { success: true }
  } catch (error) {
    return { error: "Failed to update profile." }
  }
}
