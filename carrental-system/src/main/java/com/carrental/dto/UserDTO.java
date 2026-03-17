package com.carrental.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonProperty.Access;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    
    @JsonProperty(access = Access.WRITE_ONLY)
    private String password;
    
    private String role;
    private String city;
    private Boolean active;
    private String dateOfBirth;
    private String profilePhoto;
    private String licensePhotoFront;
    private String licensePhotoBack;
    private String address;
}
