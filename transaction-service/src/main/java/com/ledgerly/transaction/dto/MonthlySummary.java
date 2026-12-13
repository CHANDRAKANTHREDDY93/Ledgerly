package com.ledgerly.transaction.dto;

import java.math.BigDecimal;
public record MonthlySummary(String month, BigDecimal totalOut, BigDecimal totalIn, long count) {
    
}
