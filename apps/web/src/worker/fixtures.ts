/** Inline fixtures for worker runtime (mirrors docs/hops-api/fixtures). */

export const fixtureProfile = {
  userId: 'USR-FIXTURE',
  displayName: 'Demo Volunteer',
  department: 'SteamRanger',
}

export const fixtureServicesToday = {
  services: [
    {
      serviceId: 'S-COCKLE-0812',
      serviceDate: '2026-12-08',
      serviceCode: 'CCKL',
      serviceName: 'Cockle Train',
      departureTime: '09:30',
      route: 'Goolwa → Victor Harbor',
      tags: ['cockle'],
    },
  ],
}

export const fixtureRosterMine = {
  turns: [
    {
      turnId: 'T-1001',
      serviceDate: '2026-12-14',
      serviceId: 'S-COCKLE',
      roleCode: 'GRD',
      roleName: 'Guard',
      periodName: 'Morning 09:30',
      gridRow: 'Cockle',
      gridCol: 'AM',
      volunteerName: 'Demo Volunteer',
      statusCode: 'filled',
    },
  ],
}

export const fixtureRosterGaps = {
  gaps: [
    {
      gapId: 'G-501',
      serviceDate: '2026-12-10',
      serviceName: 'Cockle Train',
      roleCode: 'GRD',
      roleName: 'Guard',
      urgencyCode: 'short-notice',
      description: 'Guard needed',
    },
  ],
}

export const fixtureCalendar = {
  events: [
    {
      eventId: 'E-9001',
      eventDate: '2026-12-08',
      title: 'Cockle Train',
      eventType: 'service',
      serviceCode: 'CCKL',
    },
  ],
}