# Work authorization options prompt v1
Given country {{country}}, return common work authorization statuses for job applications in that country.
Rules: include citizen/permanent resident, employer-sponsored visa, dependent/open work permit, student/post-study, other. Use official common names. Do not give legal advice. Never assume user's status.
Return ONLY JSON: {"country":"{{country}}","options":[{"value":"","label":"","needsSponsorship":false}]}
