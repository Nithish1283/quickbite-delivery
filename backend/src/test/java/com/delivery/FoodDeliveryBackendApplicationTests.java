package com.delivery;

import com.delivery.controller.AdminController;
import com.delivery.controller.TrackingController;
import com.delivery.repository.HibernateAnalyticsRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class FoodDeliveryBackendApplicationTests {

	@Autowired
	private HibernateAnalyticsRepository hibernateAnalyticsRepository;

	@Autowired
	private AdminController adminController;

	@Autowired
	private TrackingController trackingController;

	@Test
	void contextLoadsAndHibernateSqlQueriesWork() {
		Map<String, Object> stats = hibernateAnalyticsRepository.getHibernateAndDatabaseStats();
		assertThat(stats).containsKey("hibernateVersion");
		assertThat(stats).containsKey("databaseProductName");

		Map<String, Object> analytics = hibernateAnalyticsRepository.getPlatformSqlAnalytics();
		assertThat(analytics).containsKey("totalOrders");
		assertThat(analytics).containsKey("grossRevenue");

		List<Map<String, Object>> nearby = hibernateAnalyticsRepository.findNearbyStoresWithDistanceNativeSql(12.9716, 77.5946, 25.0);
		assertThat(nearby).isNotEmpty();

		ResponseEntity<Map<String, Object>> overview = adminController.getOverview();
		assertThat(overview.getStatusCode().is2xxSuccessful()).isTrue();
		assertThat(overview.getBody()).containsKeys("userCount", "storeCount", "itemCount", "orderCount");

		ResponseEntity<Map<String, Object>> radar = trackingController.getLiveRadarSnapshot(12.9716, 77.5946, 25.0);
		assertThat(radar.getStatusCode().is2xxSuccessful()).isTrue();
		assertThat(radar.getBody()).containsKeys("stores", "activeOrders", "couriers");
	}
}
