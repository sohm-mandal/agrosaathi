package com.agro.calendar;

import com.agro.region.RegionGuard;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CalendarService {

    private final RegionGuard regions;
    private final CropTaskRepository tasks;

    public CalendarService(RegionGuard regions, CropTaskRepository tasks) {
        this.regions = regions;
        this.tasks = tasks;
    }

    @Transactional(readOnly = true)
    public List<CropTaskResponse> tasksFor(String regionCode, List<UUID> cropIds) {
        String region = regions.requireKnown(regionCode);
        if (cropIds.isEmpty()) {
            return List.of();
        }
        return tasks.findForCrops(region, cropIds);
    }
}
