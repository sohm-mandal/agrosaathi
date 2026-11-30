package com.agro.admin;

import com.agro.auth.AppUser;
import com.agro.auth.AuthService;
import org.springframework.stereotype.Service;

@Service
public class AdminAccess {

    private final AuthService auth;
    private final AdminUserRepository admins;

    public AdminAccess(AuthService auth, AdminUserRepository admins) {
        this.auth = auth;
        this.admins = admins;
    }

    public AdminUser require(String authorization) {
        AppUser user = auth.requireUser(authorization);
        return admins.findById(user.getId()).orElseThrow(ForbiddenException::new);
    }

    public AppUser requireUser(String authorization) {
        return auth.requireUser(authorization);
    }
}
