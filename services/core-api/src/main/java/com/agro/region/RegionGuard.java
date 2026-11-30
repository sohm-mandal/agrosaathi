package com.agro.region;

import org.springframework.stereotype.Component;

@Component
public class RegionGuard {

    private final RegionRepository regions;

    public RegionGuard(RegionRepository regions) {
        this.regions = regions;
    }

    public String requireKnown(String regionCode) {
        String code = regionCode == null ? "" : regionCode.trim().toLowerCase();
        if (!regions.existsById(code)) {
            throw new UnknownRegionException(code);
        }
        return code;
    }
}
