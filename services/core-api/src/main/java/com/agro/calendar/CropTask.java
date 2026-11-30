package com.agro.calendar;

import com.agro.catalog.Crop;
import com.agro.region.Region;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.UUID;

/**
 * A farm task for a crop in a region, from start month to end month (1 to 12).
 * The window may wrap over the new year, for example December to February.
 */
@Entity
@Table(name = "crop_task")
public class CropTask {

    @Id
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "crop_id")
    private Crop crop;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "region_code")
    private Region region;

    @Enumerated(EnumType.STRING)
    @Column(name = "task_type", nullable = false, length = 16)
    private TaskType taskType;

    @Column(name = "start_month", nullable = false)
    private int startMonth;

    @Column(name = "end_month", nullable = false)
    private int endMonth;

    protected CropTask() {
    }

    public CropTask(UUID id, Crop crop, Region region, TaskType taskType, int startMonth, int endMonth) {
        this.id = id;
        this.crop = crop;
        this.region = region;
        this.taskType = taskType;
        this.startMonth = startMonth;
        this.endMonth = endMonth;
    }
}
