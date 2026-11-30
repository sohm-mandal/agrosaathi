package com.agro.profile;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.agro.auth.OtpSender;
import com.agro.auth.TestLogin;
import com.agro.core.AgroApplication;
import com.agro.region.Region;
import com.agro.region.RegionRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(classes = AgroApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ProfileApiTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper json;

    @Autowired
    private RegionRepository regions;

    @MockitoBean
    private OtpSender otpSender;

    private String bearer;

    @BeforeEach
    void logIn() throws Exception {
        if (regions.findById("punjab").isEmpty()) {
            regions.save(new Region("punjab", "Punjab"));
        }
        bearer = TestLogin.bearer(mvc, otpSender, json, "9000000001");
    }

    @Test
    void requiresALogin() throws Exception {
        mvc.perform(get("/api/v1/me/profile")).andExpect(status().isUnauthorized());
        mvc.perform(put("/api/v1/me/profile").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void startsEmpty() throws Exception {
        mvc.perform(get("/api/v1/me/profile").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.regionCode").doesNotExist())
                .andExpect(jsonPath("$.district").doesNotExist())
                .andExpect(jsonPath("$.landAcres").doesNotExist());
    }

    @Test
    void savesAndReadsBackTheProfileTrimmingTheDistrict() throws Exception {
        save("{\"regionCode\":\"Punjab\",\"district\":\"  Ludhiana \",\"landAcres\":2.5}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.regionCode").value("punjab"))
                .andExpect(jsonPath("$.district").value("Ludhiana"));

        mvc.perform(get("/api/v1/me/profile").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.regionCode").value("punjab"))
                .andExpect(jsonPath("$.district").value("Ludhiana"))
                .andExpect(jsonPath("$.landAcres").value(2.5));
    }

    @Test
    void savingAgainReplacesAndAnEmptyBodyClearsEverything() throws Exception {
        save("{\"regionCode\":\"punjab\",\"district\":\"Ludhiana\",\"landAcres\":4}").andExpect(status().isOk());
        save("{\"district\":\"Patiala\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.district").value("Patiala"))
                .andExpect(jsonPath("$.regionCode").doesNotExist())
                .andExpect(jsonPath("$.landAcres").doesNotExist());
        save("{\"district\":\"   \"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.district").doesNotExist());
    }

    @Test
    void rejectsAnUnknownRegion() throws Exception {
        save("{\"regionCode\":\"atlantis\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("unknown_region"));
    }

    @Test
    void rejectsLandAreasThatAreZeroNegativeOrTooLarge() throws Exception {
        for (String landAcres : new String[] {"0", "-1", "123456", "1.234"}) {
            save("{\"landAcres\":" + landAcres + "}")
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("invalid_request"));
        }
    }

    @Test
    void savesTheNameAndOptionalBirthDateThenMarksTheDetailsComplete() throws Exception {
        save("""
                {"firstName":"  Soham  ","lastName":"Mandal","dateOfBirth":"1998-08-15","detailsCompleted":false}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("Soham"))
                .andExpect(jsonPath("$.lastName").value("Mandal"))
                .andExpect(jsonPath("$.dateOfBirth").value("1998-08-15"))
                .andExpect(jsonPath("$.detailsCompleted").value(false));

        save("{\"firstName\":\"Soham\",\"regionCode\":\"punjab\",\"detailsCompleted\":true}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("Soham"))
                .andExpect(jsonPath("$.lastName").doesNotExist())
                .andExpect(jsonPath("$.regionCode").value("punjab"))
                .andExpect(jsonPath("$.detailsCompleted").value(true));
    }

    @Test
    void rejectsABirthDateInTheFutureOrBefore1900() throws Exception {
        save("{\"dateOfBirth\":\"2999-01-01\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_date"));
        save("{\"dateOfBirth\":\"1899-12-31\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_date"));
    }

    @Test
    void rejectsATooLongDistrictAndAMalformedBody() throws Exception {
        save("{\"district\":\"" + "a".repeat(65) + "\"}").andExpect(status().isBadRequest());
        save("not json").andExpect(status().isBadRequest());
    }

    private ResultActions save(String body) throws Exception {
        return mvc.perform(put("/api/v1/me/profile")
                .header("Authorization", bearer)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }
}
