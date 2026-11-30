package com.agro.calendar;

import java.util.UUID;

public record CropTaskResponse(UUID cropId, TaskType taskType, int startMonth, int endMonth) {
}
