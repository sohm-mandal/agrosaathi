package com.agro.region;

import com.agro.shared.language.LanguageGuard;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RegionService {

    private final RegionRepository regions;
    private final HelplineRepository helplines;
    private final LanguageGuard languages;
    private final RegionGuard regionGuard;

    public RegionService(
            RegionRepository regions, HelplineRepository helplines, LanguageGuard languages, RegionGuard regionGuard) {
        this.regions = regions;
        this.helplines = helplines;
        this.languages = languages;
        this.regionGuard = regionGuard;
    }

    @Transactional(readOnly = true)
    public List<RegionResponse> listRegions() {
        return regions.findAllByOrderByName().stream()
                .map(region -> new RegionResponse(region.getCode(), region.getName()))
                .toList();
    }

    /** Without a region only the nationwide helplines are returned. */
    @Transactional(readOnly = true)
    public List<HelplineResponse> listHelplines(String languageCode, String regionCode) {
        String language = languages.requireKnown(languageCode);
        boolean hasRegion = regionCode != null && !regionCode.isBlank();
        String region = hasRegion ? regionGuard.requireKnown(regionCode) : "";
        return helplines.findForRegion(language, region);
    }
}
