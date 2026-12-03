package com.agro.auth;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.agro.core.AgroApplication;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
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
class AuthApiTest {

    private static final String PHONE = "9876543210";
    private static final String E164_PHONE = "+919876543210";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper json;

    @MockitoBean
    private OtpSender otpSender;

    @Test
    void logsInWithTheSentCodeAndReadsTheProfile() throws Exception {
        String code = requestCode(PHONE);

        String token = submitCode(PHONE, code)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String bearer = "Bearer " + json.readTree(token).get("token").asText();

        mvc.perform(get("/api/v1/me").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.phone").value(E164_PHONE));
    }

    @Test
    void acceptsPhoneNumbersWithCountryCodeAndSpaces() throws Exception {
        String code = requestCode("+91 98765 43210");

        submitCode(E164_PHONE, code).andExpect(status().isOk());
    }

    @Test
    void acceptsTheLocalAdminNumber() throws Exception {
        mvc.perform(post("/api/v1/auth/otp/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"1234567890\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resendAfterSeconds").value(30));
    }

    @Test
    void rejectsAnInvalidPhoneNumber() throws Exception {
        mvc.perform(post("/api/v1/auth/otp/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"12345\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_phone"));
    }

    @Test
    void rejectsARequestWithMissingFields() throws Exception {
        mvc.perform(post("/api/v1/auth/otp/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_request"));
    }

    @Test
    void rejectsAWrongCode() throws Exception {
        String code = requestCode(PHONE);
        String wrong = code.equals("000000") ? "111111" : "000000";

        submitCode(PHONE, wrong)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_code"));
    }

    @Test
    void locksTheCodeAfterTooManyWrongAttempts() throws Exception {
        String code = requestCode(PHONE);
        String wrong = code.equals("000000") ? "111111" : "000000";

        for (int attempt = 0; attempt < 5; attempt++) {
            submitCode(PHONE, wrong).andExpect(status().isBadRequest());
        }

        submitCode(PHONE, code)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_code"));
    }

    @Test
    void doesNotAllowTheSameCodeToBeUsedTwice() throws Exception {
        String code = requestCode(PHONE);
        submitCode(PHONE, code).andExpect(status().isOk());

        submitCode(PHONE, code).andExpect(status().isBadRequest());
    }

    @Test
    void throttlesRepeatedCodeRequests() throws Exception {
        requestCode(PHONE);

        mvc.perform(post("/api/v1/auth/otp/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"" + PHONE + "\"}"))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.code").value("too_many_requests"));
    }

    @Test
    void requiresALoginForTheProfile() throws Exception {
        mvc.perform(get("/api/v1/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("unauthorized"));

        mvc.perform(get("/api/v1/me").header("Authorization", "Bearer not-a-real-token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void logoutEndsTheSession() throws Exception {
        String code = requestCode(PHONE);
        String response = submitCode(PHONE, code).andReturn().getResponse().getContentAsString();
        String bearer = "Bearer " + json.readTree(response).get("token").asText();

        mvc.perform(post("/api/v1/auth/logout").header("Authorization", bearer))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/v1/me").header("Authorization", bearer))
                .andExpect(status().isUnauthorized());
    }

    private String requestCode(String phone) throws Exception {
        mvc.perform(post("/api/v1/auth/otp/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"" + phone + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resendAfterSeconds").value(30));

        ArgumentCaptor<String> code = ArgumentCaptor.forClass(String.class);
        verify(otpSender).send(eq(E164_PHONE), code.capture());
        return code.getValue();
    }

    private ResultActions submitCode(String phone, String code) throws Exception {
        return mvc.perform(post("/api/v1/auth/otp/verify")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"phone\":\"" + phone + "\",\"code\":\"" + code + "\"}"));
    }
}
