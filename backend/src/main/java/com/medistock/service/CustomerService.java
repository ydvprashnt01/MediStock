package com.medistock.service;

import com.medistock.dto.CustomerDTO;
import com.medistock.dto.SaleResponseDTO;
import com.medistock.entity.Customer;
import com.medistock.entity.Sale;
import com.medistock.exception.BadRequestException;
import com.medistock.exception.ResourceNotFoundException;
import com.medistock.repository.CustomerRepository;
import com.medistock.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final SaleRepository saleRepository;
    private final SaleService saleService;

    @Transactional(readOnly = true)
    public List<CustomerDTO> getAllCustomers(String query) {
        List<Customer> customers;
        if (query != null && !query.trim().isEmpty()) {
            customers = customerRepository.searchCustomers(query.trim());
        } else {
            customers = customerRepository.findAll();
        }
        return customers.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CustomerDTO getCustomerById(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
        return mapToDTO(customer);
    }

    @Transactional
    public CustomerDTO createCustomer(CustomerDTO dto) {
        if (dto.getMobileNumber() != null && !dto.getMobileNumber().trim().isEmpty()) {
            if (customerRepository.findByMobileNumber(dto.getMobileNumber().trim()).isPresent()) {
                throw new BadRequestException("Customer with mobile number " + dto.getMobileNumber() + " already exists");
            }
        }

        Customer customer = Customer.builder()
                .name(dto.getName().trim())
                .mobileNumber(dto.getMobileNumber() != null ? dto.getMobileNumber().trim() : null)
                .email(dto.getEmail())
                .address(dto.getAddress())
                .totalPurchases(BigDecimal.ZERO)
                .build();

        Customer saved = customerRepository.save(customer);
        return mapToDTO(saved);
    }

    @Transactional
    public CustomerDTO updateCustomer(Long id, CustomerDTO dto) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));

        if (dto.getMobileNumber() != null && !dto.getMobileNumber().trim().isEmpty()) {
            customerRepository.findByMobileNumber(dto.getMobileNumber().trim())
                    .ifPresent(existing -> {
                        if (!existing.getId().equals(id)) {
                            throw new BadRequestException("Customer with mobile number " + dto.getMobileNumber() + " already exists");
                        }
                    });
            customer.setMobileNumber(dto.getMobileNumber().trim());
        } else {
            customer.setMobileNumber(null);
        }

        customer.setName(dto.getName().trim());
        customer.setEmail(dto.getEmail());
        customer.setAddress(dto.getAddress());

        Customer updated = customerRepository.save(customer);
        return mapToDTO(updated);
    }

    @Transactional(readOnly = true)
    public List<SaleResponseDTO> getCustomerPurchases(Long customerId) {
        List<Sale> sales = saleRepository.findByCustomerIdOrderBySaleDateDesc(customerId);
        return sales.stream().map(saleService::mapToDTO).collect(Collectors.toList());
    }

    @Transactional
    public void deleteCustomer(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));

        int salesCount = saleRepository.findByCustomerIdOrderBySaleDateDesc(id).size();
        if (salesCount > 0) {
            throw new BadRequestException("Cannot delete customer with purchase history (" + salesCount + " sales)");
        }

        customerRepository.delete(customer);
    }

    public CustomerDTO mapToDTO(Customer customer) {
        int purchaseCount = saleRepository.findByCustomerIdOrderBySaleDateDesc(customer.getId()).size();
        return CustomerDTO.builder()
                .id(customer.getId())
                .name(customer.getName())
                .mobileNumber(customer.getMobileNumber())
                .email(customer.getEmail())
                .address(customer.getAddress())
                .totalPurchases(customer.getTotalPurchases())
                .purchaseCount(purchaseCount)
                .createdAt(customer.getCreatedAt())
                .build();
    }
}
