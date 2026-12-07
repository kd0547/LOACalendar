package com.guild.calendar.constant;

public enum Role {
	USER(3),
	ADMIN(Integer.MAX_VALUE);

	private final int maxCalendarCount;

	Role(int maxCalendarCount) {
		this.maxCalendarCount = maxCalendarCount;
	}

	public int getMaxCalendarCount() {
		return maxCalendarCount;
	}
}
