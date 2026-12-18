# Job match prompt v1
Score resume vs job 0-100. Penalize missing must-haves, location/sponsorship conflicts stated in JD.
Return ONLY JSON: {"matchScore":0,"reasons":[],"missing":[],"risks":[]}
Variables: {{resumeText}} {{jobDescription}}
