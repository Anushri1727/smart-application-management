import type { ApplicationFormValues } from "../schemas/application.schema";

export interface PersonalDetails {
    firstName: string;
    lastName:string;
    email:string;
    phone:string;
    dateOfBirth?:string
}

export interface AddressDetails {
    country: string;
    state: string;
    city:string;
    postalCode:string;
    street:string;
}

export interface EducationalDetails {
    educationalLevel : string;
    degree: string;
    institution: string;
    passingYear: string;
}

export interface EmploymentDetails {
    employmentType : string;
    company : string;
    designation : string;
    experience : number;
    internshipExperience: string;
    previousCompany: string;
}

export interface ApplicationFormData {
    personal : PersonalDetails;
    address : AddressDetails;
    education: EducationalDetails;
    employment : EmploymentDetails;
}

export type ApplicationRecord = ApplicationFormValues & {
    id:string;
    createdAt:string
}