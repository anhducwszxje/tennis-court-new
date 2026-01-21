package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import com.group5.TennisCourtManagementSystem.service.UserService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE,makeFinal=true)
public class UserServiceImpl implements UserService {
    UserRepository userRepository;

}
