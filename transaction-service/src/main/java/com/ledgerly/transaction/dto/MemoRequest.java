package com.ledgerly.transaction.dto;

import jakarta.validation.constraints.Size;

public record MemoRequest(@Size(max = 255) String memo) {}
