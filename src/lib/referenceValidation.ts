import { z } from "zod";

export let userValidation = z.object({
    userName: z.string().min(1, "Username is required").max(64),
    userMobile: z.string()

        .length(10, 'Mobile number must be 10 digits long')
});

export let friendValidation = z.object({
    friendName: z.string()
        .min(1, "Friend Name is required")
        .max(64, "Friend Name must be less than 64 characters")
        .regex(/^[A-Za-z\s]+$/, "Friend Name must not contain numbers or special characters"),
    friendMobile: z.string().length(10, 'Friend Mobile number must be 10 digits long'),
    loanType: z.string().min(1, "Please select an option")
})

export let userProfileValidation = z.object({
    name: z
        .string()
        .min(1, "Name is required")
        .max(64, "Name must be less than 64 characters")
        .regex(/^[A-Za-z\s]+$/, "Name must not contain numbers or special characters"),
    email: z.string().email("Invalid email format"),
    mobile: z.string().length(10, 'Mobile number must be 10 digits long'),
    address: z.string().min(1, "Address is required").max(64),
    city: z.string().min(1, "City is required")
        .max(64, "City must be less than 64 characters")
        .regex(/^[A-Za-z\s]+$/, "City must not contain numbers or special characters"),
    country: z.string().min(1, "Country is required")
        .max(10, "Country must be less than 10 characters")
        .regex(/^[A-Za-z\s]+$/, "Country must not contain numbers or special characters"),
    state: z.string().min(1, "State is required")
        .max(30, "State must be less than 30 characters")
        .regex(/^[A-Za-z\s]+$/, "State must not contain numbers or special characters"),
    zipcode: z
        .string()
        .regex(/^\d{6}$/, "Zipcode must contain only digits")
        .length(6, 'Zipcode must be exactly 6 digits long'), 
})

