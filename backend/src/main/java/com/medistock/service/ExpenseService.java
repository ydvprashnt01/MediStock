package com.medistock.service;

import com.medistock.dto.ExpenseDTO;
import com.medistock.entity.Expense;
import com.medistock.exception.ResourceNotFoundException;
import com.medistock.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;

    @Transactional(readOnly = true)
    public List<ExpenseDTO> getExpenses(String category, LocalDate startDate, LocalDate endDate) {
        String cleanCategory = (category != null && !category.trim().isEmpty() && !category.equalsIgnoreCase("ALL")) ? category.trim() : null;
        List<Expense> expenses = expenseRepository.findExpensesFiltered(cleanCategory, startDate, endDate);
        return expenses.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ExpenseDTO getExpenseById(Long id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id: " + id));
        return mapToDTO(expense);
    }

    @Transactional
    public ExpenseDTO createExpense(ExpenseDTO dto) {
        Expense expense = Expense.builder()
                .category(dto.getCategory().toUpperCase().trim())
                .title(dto.getTitle().trim())
                .amount(dto.getAmount())
                .expenseDate(dto.getExpenseDate())
                .paymentMethod(dto.getPaymentMethod() != null ? dto.getPaymentMethod() : "CASH")
                .notes(dto.getNotes())
                .build();

        Expense saved = expenseRepository.save(expense);
        return mapToDTO(saved);
    }

    @Transactional
    public ExpenseDTO updateExpense(Long id, ExpenseDTO dto) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id: " + id));

        expense.setCategory(dto.getCategory().toUpperCase().trim());
        expense.setTitle(dto.getTitle().trim());
        expense.setAmount(dto.getAmount());
        expense.setExpenseDate(dto.getExpenseDate());
        expense.setPaymentMethod(dto.getPaymentMethod());
        expense.setNotes(dto.getNotes());

        Expense updated = expenseRepository.save(expense);
        return mapToDTO(updated);
    }

    @Transactional
    public void deleteExpense(Long id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id: " + id));
        expenseRepository.delete(expense);
    }

    @Transactional(readOnly = true)
    public BigDecimal getTotalExpenses(LocalDate startDate, LocalDate endDate) {
        return expenseRepository.sumTotalExpensesBetween(startDate, endDate);
    }

    @Transactional(readOnly = true)
    public Map<String, BigDecimal> getExpensesByCategory(LocalDate startDate, LocalDate endDate) {
        List<Object[]> rows = expenseRepository.getExpensesByCategory(startDate, endDate);
        Map<String, BigDecimal> map = new HashMap<>();
        for (Object[] row : rows) {
            String cat = (String) row[0];
            BigDecimal amount = (BigDecimal) row[1];
            map.put(cat, amount);
        }
        return map;
    }

    public ExpenseDTO mapToDTO(Expense expense) {
        return ExpenseDTO.builder()
                .id(expense.getId())
                .category(expense.getCategory())
                .title(expense.getTitle())
                .amount(expense.getAmount())
                .expenseDate(expense.getExpenseDate())
                .paymentMethod(expense.getPaymentMethod())
                .notes(expense.getNotes())
                .createdAt(expense.getCreatedAt())
                .build();
    }
}
