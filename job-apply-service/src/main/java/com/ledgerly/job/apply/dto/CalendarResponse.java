package com.ledgerly.job.apply.dto;

import java.util.List;

public record CalendarResponse(long monthCount, List<CalendarDay> days) {}
