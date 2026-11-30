package com.agro.calendar;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.agro.catalog.Crop;
import com.agro.catalog.CropRepository;
import com.agro.core.AgroApplication;
import com.agro.region.Helpline;
import com.agro.region.HelplineName;
import com.agro.region.HelplineRepository;
import com.agro.region.Region;
import com.agro.region.RegionRepository;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(classes = AgroApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class CalendarApiTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private CropRepository crops;

    @Autowired
    private RegionRepository regions;

    @Autowired
    private CropTaskRepository tasks;

    @Autowired
    private HelplineRepository helplines;

    private Crop wheat;
    private Crop paddy;
    private Region punjab;
    private Region maharashtra;

    @BeforeEach
    void seed() {
        wheat = crops.findAll().stream().filter(crop -> crop.getCode().equals("wheat")).findFirst().orElseThrow();
        paddy = crops.findAll().stream().filter(crop -> crop.getCode().equals("paddy")).findFirst().orElseThrow();
        punjab = regions.findById("punjab").orElseGet(() -> regions.save(new Region("punjab", "Punjab")));
        maharashtra = regions.findById("maharashtra").orElseGet(() -> regions.save(new Region("maharashtra", "Maharashtra")));
    }

    @Test
    void listsRegionsByName() throws Exception {
        mvc.perform(get("/api/v1/regions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.code == 'maharashtra')].name").value("Maharashtra"))
                .andExpect(jsonPath("$[?(@.code == 'punjab')].name").value("Punjab"));
    }

    @Test
    void returnsOnlyTheTasksOfTheRegionAndCrops() throws Exception {
        tasks.save(new CropTask(UUID.randomUUID(), wheat, punjab, TaskType.SOWING, 11, 12));
        tasks.save(new CropTask(UUID.randomUUID(), paddy, punjab, TaskType.SOWING, 6, 7));
        tasks.save(new CropTask(UUID.randomUUID(), wheat, maharashtra, TaskType.SOWING, 10, 11));

        mvc.perform(get("/api/v1/calendar").param("region", "punjab").param("crops", wheat.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].cropId").value(wheat.getId().toString()))
                .andExpect(jsonPath("$[0].taskType").value("SOWING"))
                .andExpect(jsonPath("$[0].startMonth").value(11))
                .andExpect(jsonPath("$[0].endMonth").value(12));
    }

    @Test
    void acceptsSeveralCropsAndKeepsWindowsThatWrapOverTheNewYear() throws Exception {
        tasks.save(new CropTask(UUID.randomUUID(), wheat, punjab, TaskType.IRRIGATION, 12, 2));
        tasks.save(new CropTask(UUID.randomUUID(), paddy, punjab, TaskType.FERTILISER, 7, 8));

        mvc.perform(get("/api/v1/calendar")
                        .param("region", "punjab")
                        .param("crops", wheat.getId() + "," + paddy.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[?(@.startMonth == 12)].endMonth").value(2));
    }

    @Test
    void returnsNothingWhenNoCropIsGiven() throws Exception {
        mvc.perform(get("/api/v1/calendar").param("region", "punjab").param("crops", ""))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void rejectsAnUnknownRegion() throws Exception {
        mvc.perform(get("/api/v1/calendar").param("region", "atlantis").param("crops", wheat.getId().toString()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("unknown_region"));
    }

    @Test
    void rejectsMissingParametersAndMalformedCropIds() throws Exception {
        mvc.perform(get("/api/v1/calendar").param("crops", wheat.getId().toString()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_request"));
        mvc.perform(get("/api/v1/calendar").param("region", "punjab").param("crops", "not-a-uuid"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_request"));
    }

    @Test
    void returnsNationwideAndRegionalHelplinesInTheRequestedLanguageWithEnglishFallback() throws Exception {
        Helpline nationwide = helplines.save(new Helpline(UUID.randomUUID(), null, "18000000001"));
        Helpline regional = helplines.save(new Helpline(UUID.randomUUID(), punjab, "18000000002"));
        helplines.save(new Helpline(UUID.randomUUID(), maharashtra, "18000000003"));
        saveName(nationwide, "en", "National line");
        saveName(nationwide, "hi", "राष्ट्रीय लाइन");
        saveName(regional, "en", "Punjab line");

        mvc.perform(get("/api/v1/helplines").param("lang", "hi").param("region", "punjab"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.phone == '18000000003')]", hasSize(0)))
                .andExpect(jsonPath("$[?(@.phone == '18000000001')].name").value("राष्ट्रीय लाइन"))
                .andExpect(jsonPath("$[?(@.phone == '18000000002')].name").value("Punjab line"))
                .andExpect(jsonPath("$[?(@.phone == '1800-180-1551')].name").value("किसान कॉल सेंटर"));
    }

    @Test
    void returnsOnlyNationwideHelplinesWhenNoRegionIsGiven() throws Exception {
        Helpline nationwide = helplines.save(new Helpline(UUID.randomUUID(), null, "18000000001"));
        helplines.save(new Helpline(UUID.randomUUID(), punjab, "18000000002"));
        saveName(nationwide, "en", "National line");

        mvc.perform(get("/api/v1/helplines").param("lang", "en"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.phone == '18000000002')]", hasSize(0)))
                .andExpect(jsonPath("$[?(@.phone == '18000000001')].name").value("National line"))
                .andExpect(jsonPath("$[?(@.phone == '1800-180-1551')].name").value("Kisan Call Centre"));
    }

    @Test
    void rejectsAnUnknownRegionOrLanguageForHelplines() throws Exception {
        mvc.perform(get("/api/v1/helplines").param("region", "atlantis"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("unknown_region"));
        mvc.perform(get("/api/v1/helplines").param("lang", "xx"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("unknown_language"));
    }

    @Autowired
    private jakarta.persistence.EntityManager entityManager;

    private void saveName(Helpline helpline, String language, String name) {
        entityManager.persist(new HelplineName(UUID.randomUUID(), helpline, language, name));
    }
}
