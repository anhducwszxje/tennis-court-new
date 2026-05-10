package com.group5.TennisCourtManagementSystem.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;


@Component
@ConfigurationProperties(prefix = "app.late-checkout")
@Getter
@Setter
public class LateCheckoutConfig {

    /** Thời gian ân hạn (phút). Mặc định 10 phút. */
    private int graceMinutes = 10;

    /** Đơn vị làm tròn (phút). Mặc định 60 phút = 1 giờ. */
    private int roundingUnitMinutes = 60;

    /** Hệ số nhân so với giá/giờ của sân. Mặc định 1.0. */
    private double penaltyRateMultiplier = 1.0;
}
