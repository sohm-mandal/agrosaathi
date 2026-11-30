package com.agro.region;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class RegionController {

    private final RegionService regions;

    public RegionController(RegionService regions) {
        this.regions = regions;
    }

    @GetMapping("/regions")
    public List<RegionResponse> regions() {
        return regions.listRegions();
    }

    @GetMapping("/helplines")
    public List<HelplineResponse> helplines(
            @RequestParam(defaultValue = "hi") String lang, @RequestParam(required = false) String region) {
        return regions.listHelplines(lang, region);
    }
}
