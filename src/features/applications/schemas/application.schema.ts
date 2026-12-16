import {z} from 'zod';

export const applicationSchema = z.object({
    personal: z.object({
        firstName: z.string().min(2, "Minimum 2 characters"),
        lastName: z.string().min(2, "Minimum 2 characters"),
        email: z.string().email("Invalid email"),
        phone: z.string().min(10, "Enter valid phone number"),
        dateOfBirth : z.string().min(1, "Required"),
    }),

    address: z.object({
        country: z.string().min(1, "Required"),
        state: z.string().min(1, "Required"),
        city : z.string().min(1, "Required"),
        postalCode: z.string().min(1, "Required"),
        street: z.string().min(1, "Required"),
    }),

    education: z.object({
        educationalLevel: z.string().min(1, "Required"),
        degree: z.string().min(1, "Required"),
        institution: z.string().min(1, "Required"),
        passingYear: z.string().min(1, "Required"),
    }),

    employment: z.object({
        employmentType:z.string().min(1, "Required"),
        company: z.string(),
        designation: z.string(),
        experience: z.number().min(0),
        internshipExperience: z.string(),
        previousCompany: z.string(),
    })
})

export type ApplicationFormValues = z.infer<
    typeof applicationSchema
>;