package com.agro.profile;

import com.agro.auth.AppUser;
import com.agro.auth.AuthService;
import com.agro.region.RegionGuard;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    private final AuthService auth;
    private final RegionGuard regions;
    private final UserProfileRepository profiles;
    private final Clock clock;

    public ProfileService(AuthService auth, RegionGuard regions, UserProfileRepository profiles, Clock clock) {
        this.auth = auth;
        this.regions = regions;
        this.profiles = profiles;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public ProfileResponse get(String authorization) {
        AppUser user = auth.requireUser(authorization);
        return profiles.findById(user.getId()).map(ProfileService::toResponse).orElseGet(ProfileResponse::empty);
    }

    @Transactional
    public ProfileResponse save(String authorization, ProfileRequest request) {
        AppUser user = auth.requireUser(authorization);
        String region = isBlank(request.regionCode()) ? null : regions.requireKnown(request.regionCode());
        String district = isBlank(request.district()) ? null : request.district().trim();
        LocalDate dateOfBirth = request.dateOfBirth();
        if (dateOfBirth != null && !isPlausibleBirthDate(dateOfBirth)) {
            throw new InvalidDateOfBirthException();
        }
        UserProfile profile = new UserProfile(
                user.getId(),
                blankToNull(request.firstName()),
                blankToNull(request.lastName()),
                dateOfBirth,
                region,
                district,
                request.landAcres(),
                Boolean.TRUE.equals(request.detailsCompleted()),
                LocalDateTime.now(clock));
        return toResponse(profiles.save(profile));
    }

    private boolean isPlausibleBirthDate(LocalDate dateOfBirth) {
        LocalDate today = LocalDate.now(clock);
        return !dateOfBirth.isAfter(today) && !dateOfBirth.isBefore(LocalDate.of(1900, 1, 1));
    }

    private static String blankToNull(String value) {
        if (isBlank(value)) {
            return null;
        }
        return value.trim().replaceAll("\\s+", " ");
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private static ProfileResponse toResponse(UserProfile profile) {
        return new ProfileResponse(
                profile.getFirstName(),
                profile.getLastName(),
                profile.getDateOfBirth(),
                profile.getRegionCode(),
                profile.getDistrict(),
                profile.getLandAcres(),
                profile.isDetailsCompleted());
    }
}
