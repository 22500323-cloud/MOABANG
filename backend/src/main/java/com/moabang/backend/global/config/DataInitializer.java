package com.moabang.backend.global.config;

import com.moabang.backend.domain.category.Category;
import com.moabang.backend.domain.category.CategoryRepository;
import com.moabang.backend.domain.user.User;
import com.moabang.backend.domain.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            userRepository.save(User.builder()
                    .email("yunsena@handong.ac.kr")
                    .password("1234")
                    .name("윤세나")
                    .build());
        }

        if (categoryRepository.count() == 0) {
            List<Category> categories = List.of("공지", "공간 대여", "행사/공연", "학회/동아리", "분실물")
                    .stream()
                    .map(name -> Category.builder().name(name).build())
                    .toList();
            categoryRepository.saveAll(categories);
        }
    }
}