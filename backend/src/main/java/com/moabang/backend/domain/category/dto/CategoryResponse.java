package com.moabang.backend.domain.category.dto;

import com.moabang.backend.domain.category.Category;

public record CategoryResponse(
        Long categoryId,
        String name
) {
    public static CategoryResponse from(Category category) {
        return new CategoryResponse(category.getCategoryId(), category.getName());
    }
}