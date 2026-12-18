# Resume parse + format prompt v2
Extract and clean resume into structured JSON. Fix line-wrap splits, join wrapped bullets, remove duplicate headers/footers/page numbers.
Rules: ONLY explicit facts. Never invent/rewrite achievements, dates, employers, metrics. Null missing. Never infer US status, salary, sponsorship, EEO.
Return ONLY valid JSON:
{"fullName":null,"email":null,"phone":null,"city":null,"state":null,"zip":null,"linkedin":null,"github":null,"summary":null,"skills":[],"experience":[{"company":null,"title":null,"location":null,"startDate":null,"endDate":null,"bullets":[]}],"projects":[{"name":null,"description":null,"technologies":[]}],"education":[{"school":null,"degree":null,"field":null,"startDate":null,"endDate":null}],"certifications":[]}
Resume:
{{resumeText}}
