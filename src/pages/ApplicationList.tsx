import { useEffect, useState } from "react"
import type { ApplicationRecord } from "../features/applications/types/application.types"

const APPLICATIONS_KEY = "applications"

const ApplicationList = () => {
    const [applications, setApplications] = useState<ApplicationRecord[]>([])

    const [search, setSearch] = useState("");

    const [debounceSearch, setDebounceSearch] = useState("")

    const [employmentFilter, setEmploymentFilter] = useState("All");

    const [educationFilter, setEducationFilter] = useState("All")

    const [sortField, setSortField] = useState<"name" | "experience" | "createdAt">("name")

    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebounceSearch(search)
        }, 500)
        return () => clearTimeout(timer)
    }, [search])

    const filteredApplications = applications.filter((application) => {
        const fullName = `${application.personal.firstName} ${application.personal.lastName}`

        const matchesSearch =
            fullName.toLowerCase().includes(debounceSearch.toLowerCase()) || application.personal.email.toLowerCase().includes(debounceSearch.toLowerCase()) || application.employment.company.toLowerCase().includes(debounceSearch.toLowerCase())

        const matchesEmployment = employmentFilter === "All" || application.employment.employmentType === employmentFilter

        const matchesEducation = educationFilter === "All" || application.education.educationalLevel === educationFilter


        return matchesSearch && matchesEmployment && matchesEducation
    })

    const handleSort = (field: typeof sortField) => {
        if (sortField === field) {
            setSortOrder((prev) => prev === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortOrder("asc");
        }
    };

    const sortedApplications = [...filteredApplications].sort((a, b) => {
    let valueA: string | number;
    let valueB: string | number;

    if (sortField === "name") {
        valueA = `${a.personal.firstName} ${a.personal.lastName}`.toLowerCase();
        valueB = `${b.personal.firstName} ${b.personal.lastName}`.toLowerCase();
    } 
    else if (sortField === "experience") {
        valueA = a.employment.experience ?? 0;
        valueB = b.employment.experience ?? 0;
    } 
    else {
        valueA = new Date(a.createdAt).getTime();
        valueB = new Date(b.createdAt).getTime();
    }

    if (valueA < valueB) return sortOrder === "asc" ? -1 : 1;
    if (valueA > valueB) return sortOrder === "asc" ? 1 : -1;

    return 0;
});

    const loadApplications = () => {
        try {
            const savedApplications = localStorage.getItem(APPLICATIONS_KEY)

            setApplications(savedApplications ? JSON.parse(savedApplications) : [])
        } catch {
            setApplications([])
        }
    }

    useEffect(() => {
        loadApplications();

        window.addEventListener("applicationsUpdated", loadApplications)

        return () => {
            window.removeEventListener("applicationsUpdated", loadApplications)
        }
    }, [])

    return (
        <div className="application-list">
            <h2>Application Management</h2>

            <input type="text" placeholder="search name, email, company" value={search} onChange={(e) => setSearch(e.target.value)} />

            <select
                value={employmentFilter}
                onChange={(e) => setEmploymentFilter(e.target.value)}
            >
                <option value="All">All Employment Types</option>
                <option value="Fresher">Fresher</option>
                <option value="Experienced">Experienced</option>
            </select>

            <select
                value={educationFilter}
                onChange={(e) => setEducationFilter(e.target.value)}
            >
                <option value="All">All Education Levels</option>
                <option value="Graduate">Graduate</option>
                <option value="Postgraduate">Postgraduate</option>
            </select>

            <table>
                <thead>
                    <tr>
                        <th>Applicant Name
                        </th>
                        <th>Email</th>
                        <th>Education</th>
                        <th>Employment Type</th>
                        <th onClick={() => handleSort("experience")}>
    Experience {sortField === "experience" && (sortOrder === "asc" ? "↑" : "↓")}
</th>

<th onClick={() => handleSort("createdAt")}>
    Created Date {sortField === "createdAt" && (sortOrder === "asc" ? "↑" : "↓")}
</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredApplications.length === 0 ? (
                        <tr>
                            <td>No matching applications found</td>
                        </tr>
                    ) : (
                        sortedApplications.map((application) => (
                            <tr key={application.id}>
                                <td>{application.personal.firstName}{" "}{application.personal.lastName}</td>
                                <td>{application.personal.email}</td>
                                <td>{application.education.educationalLevel}</td>
                                <td>{application.employment.employmentType}</td>
                                <td>{application.employment.company || "N/A"}</td>
                                <td>{application.employment.experience ?? 0} years</td>
                                <td>{new Date(application.createdAt).toLocaleDateString()}</td>
                            </tr>
                        ))
                    )}


                </tbody>
            </table>
        </div>
    )
}


export default ApplicationList