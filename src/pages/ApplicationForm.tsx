import { useState, useEffect, useRef } from "react"
import {useForm} from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { applicationSchema, type ApplicationFormValues } from "../features/applications/schemas/application.schema"
import type { ApplicationRecord } from "../features/applications/types/application.types"

const DRAFT_KEY = "applicationDraft"


const APPLICATIONS_KEY = "applications"

const getSavedDraft = (): ApplicationFormValues | undefined => {
    try {
        const draft = localStorage.getItem(DRAFT_KEY);
        return draft ? JSON.parse(draft) : undefined;
    } catch {
        return undefined
    }
}

const locationData: Record<string, Record<string, string[]>>= {
    India: {
        Maharashtra: ["Mumbai", "Pune", "Nagpur"],
        "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur"],
        Karnataka: ["Bangalore", "Mysore"],
    },
    USA: {
        California: ["Los Angeles", "San Francisco"],
        Texas: ["Austin", "Dallas"],
    },
    UK: {
    England: ["London", "Manchester"],
    Scotland: ["Edinburgh", "Glasgow"],
  },
}

const ApplicationForm = () => {

    const [step, setStep]= useState(0);

    const steps = [
        "personal Details",
        "Address Details",
        "Education Details",
        "Employment Details",
        "Review & Submit"
    ]

    const {register, handleSubmit, trigger, getValues, watch, setValue, formState: {errors},} = useForm<ApplicationFormValues>({
        resolver: zodResolver(applicationSchema),
        defaultValues: getSavedDraft() ?? {
            personal: {
                firstName:"",
                lastName:"",
                email:"",
                phone:"",
                dateOfBirth:"",
            },
            address:{
                country:"",
                state:"",
                city:"",
                postalCode:"",
                street:"",
            },
            education:{
                educationalLevel:"",
                degree:"",
                institution:"",
                passingYear:""
            },
            employment:{
                employmentType:"",
                company:"",
                designation:"",
                experience:0,
                internshipExperience: "",
                previousCompany: "",
            }
        }
    })

    const selectedCountry = watch("address.country");
    const selectedState = watch("address.state");
    const employmentType = watch("employment.employmentType");

    const states = Object.keys(
    locationData[selectedCountry] || {}
    );

    const cities =
    locationData[selectedCountry]?.[selectedState] || [];

    const handleNext = async()=> {
        let fields : (keyof ApplicationFormValues)[]=[
            "personal",
            "address",
            "education",
            "employment",
        ];

        const isValid = await trigger(fields[step]);
        
        if(isValid && step < 4){
            setStep((prev)=> prev + 1)
        }
    }

    const handlePrevious=()=> {
        setStep((prev)=> Math.max(prev-1, 0))
    }

   const onSubmit = (data: ApplicationFormValues) => {
    const savedApplications: ApplicationRecord[] = JSON.parse(
        localStorage.getItem(APPLICATIONS_KEY) || "[]"
    );

    const newApplication: ApplicationRecord = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
    };

    const updatedApplications = [
        ...savedApplications,
        newApplication,
    ];

    localStorage.setItem(
        APPLICATIONS_KEY,
        JSON.stringify(updatedApplications)
    );

    localStorage.removeItem(DRAFT_KEY);

    alert("Application submitted successfully!");

    window.dispatchEvent(new Event("applicationsUpdated"))
};

    const onError = (errors: unknown)=> {
        console.log("Blocked by validation erros", errors)
    }

    const isInitialCountry = useRef(true);
    const isInitialState = useRef(true)

    useEffect(() => {
        if(isInitialCountry.current){
            isInitialCountry.current = false;
            return
        }
    setValue("address.state", "");
    setValue("address.city", "");
    }, [selectedCountry, setValue]);

    useEffect(() => {
        if (isInitialState.current) {
        isInitialState.current = false;
        return;
    }
    setValue("address.city", "");
    }, [selectedState, setValue]);

    useEffect(()=> {
        const subscription = watch((value)=> {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(value))
        });
        return () => subscription.unsubscribe()
    }, [watch])

  return (
    <form className="application-form" onSubmit={handleSubmit(onSubmit, onError)}>
       {/* <h2>{steps[step]}</h2> */}
       <h1>Step {step+1} of {steps.length}</h1>
       {step===0 && (
        <>
        <h2>Personal Details</h2>

        <label>First Name:</label>
        <input placeholder="First Name" {...register("personal.firstName")}/>
        <p>{errors.personal?.firstName?.message}</p>

        <label>Last Name:</label>
        <input placeholder="Last Name" {...register("personal.lastName")}/>
        <p>{errors.personal?.lastName?.message}</p>
        
        <label>Email:</label>
        <input placeholder="email" {...register("personal.email")}/>
        <p>{errors.personal?.email?.message}</p>

        <label>Phone:</label>
        <input placeholder="Phone" {...register("personal.phone")}/>
        <p>{errors.personal?.phone?.message}</p>

        <label>Date Of Birth</label>
        <input type="date" {...register("personal.dateOfBirth")}/>
        <p>{errors.personal?.dateOfBirth?.message}</p>

        </>
       )}
       {step===1 && (
        <>
        <h2>Address Details</h2>
        <select {...register("address.country")}>
            <option value="">Select Country</option>
            <option value="India">India</option>
            <option value="USA">USA</option>
            <option value="UK">UK</option>
        </select>

        <select {...register("address.state")} disabled={!selectedCountry}>
            <option value="">Select State</option>
            {states.map((state)=> (
                <option key={state} value={state}>{state}</option>
            ))}
        </select>

        <select  
            {...register("address.city")}
            disabled={!selectedState}>
           <option value="">Select City</option>
           {cities.map((city)=> (
            <option key={city} value={city}>{city}</option>
           ))}
        </select>

        <input placeholder="Street" {...register("address.street")}/>
        <input placeholder="postal Code" {...register("address.postalCode")}/>
        </>
       )}
       {step===2 && (
        <>
        <h2>Education Details</h2>
        <select {...register("education.educationalLevel")}>
            <option value="">Select Education</option>
            <option value="Graduate">Graduate</option>
            <option value="Postgraduate">Postgraduate</option>
        </select>
        <input placeholder="Degree" {...register("education.degree")}/>
        <input placeholder="Institutions" {...register("education.institution")}/>
        <input placeholder="Passing year" {...register("education.passingYear")}/>
        </>
       )}
       {step === 3 && (
        <>
            <h2>Employment Details</h2>

            <select {...register("employment.employmentType")}>
            <option value="">Select Employment Type</option>
            <option value="Fresher">Fresher</option>
            <option value="Experienced">Experienced</option>
            </select>
              {employmentType === "Fresher" && (
            <>
                <input
                placeholder="Internship Experience"
                {...register("employment.internshipExperience")}
                />
            </>
            )}

             {employmentType === "Experienced" && (
      <>
        <input
          placeholder="Current Company"
          {...register("employment.company")}
        />

        <input
          placeholder="Designation"
          {...register("employment.designation")}
        />

        <input
          type="number"
          placeholder="Experience"
          {...register("employment.experience", {
            valueAsNumber: true,
          })}
        />

        <input
          placeholder="Previous Company"
          {...register("employment.previousCompany")}
        />
      </>
    )}
        </>
        )}
       {step===4 && (
        <>
        <h2>Review Application</h2>
        <pre>
            {JSON.stringify(getValues(), null, 2)}
        </pre>
        </>
       )}

       {step>0 && (
        <button type="button" onClick={handlePrevious}>Previous</button>
       )}
       {step<4 ? (<button type="button" onClick={handleNext}>Next</button>) : (<button type="submit">Submit Application</button>)}
    </form>
  )
}

export default ApplicationForm