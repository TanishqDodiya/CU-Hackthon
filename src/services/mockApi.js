// Mock API service to simulate backend responses
class MockApiService {
  constructor() {
    this.baseAgentData = {
      codStatus: 'Limited',
      dailyLimit: 1000,
      currentExposure: 2500,
      pendingCollections: 800,
      reason: 'Deposit delay detected (18 hours)',
      lastDepositTime: 'Last deposit: 2 hours ago'
    };

    this.baseWarehouseData = {
      summary: {
        pendingCash: 45000,
        activeCodAgents: 8,
      },
      agents: [
        {
          id: 'AG001',
          name: 'Rajesh Kumar',
          codStatus: 'Allowed',
          exposureAmount: 15000,
          amountDeposited: 12000,
          lastDeposit: '2 hours ago',
          dailyLimit: 5000
        },
        {
          id: 'AG002', 
          name: 'Priya Sharma',
          codStatus: 'Limited',
          exposureAmount: 8000,
          amountDeposited: 6000,
          lastDeposit: '18 hours ago',
          dailyLimit: 2000
        },
        {
          id: 'AG003',
          name: 'Amit Singh',
          codStatus: 'Blocked',
          exposureAmount: 12000,
          amountDeposited: 0,
          lastDeposit: '3 days ago',
          dailyLimit: 0
        },
        {
          id: 'AG004',
          name: 'Sunita Devi',
          codStatus: 'Allowed',
          exposureAmount: 10000,
          amountDeposited: 9500,
          lastDeposit: '1 hour ago',
          dailyLimit: 4000
        }
      ],
      recentDeposits: [
        { agentName: 'Rajesh Kumar', amount: 3000, time: '2 hours ago' },
        { agentName: 'Sunita Devi', amount: 2500, time: '1 hour ago' },
        { agentName: 'Priya Sharma', amount: 1500, time: '18 hours ago' },
        { agentName: 'Vikram Patel', amount: 2000, time: '6 hours ago' }
      ],
      enforcement: {
        allowedAgents: 2,
        limitedAgents: 1,
        blockedAgents: 1
      }
    };

    this.baseCompanyData = {
      summary: {
        totalExposure: 245000,
        highRiskAgents: 3,
        totalPendingCash: 45000,
        restrictedAreas: 2
      },
      agents: [
        {
          id: 'AG001',
          name: 'Rajesh Kumar',
          riskScore: 25,
          riskTrend: 'Stable',
          codStatus: 'Allowed',
          exposureAmount: 15000,
          decisionReason: 'Consistent delivery performance',
          exposureBefore: 15000,
          exposureAfter: 15000
        },
        {
          id: 'AG002', 
          name: 'Priya Sharma',
          riskScore: 45,
          riskTrend: 'Increasing',
          codStatus: 'Limited',
          exposureAmount: 8000,
          decisionReason: 'Recent deposit delays observed',
          exposureBefore: 8000,
          exposureAfter: 6000
        },
        {
          id: 'AG003',
          name: 'Amit Singh',
          riskScore: 78,
          riskTrend: 'Increasing',
          codStatus: 'Disabled',
          exposureAmount: 12000,
          decisionReason: 'Multiple failed deposits in last week',
          exposureBefore: 12000,
          exposureAfter: 0
        },
        {
          id: 'AG004',
          name: 'Sunita Devi',
          riskScore: 32,
          riskTrend: 'Decreasing',
          codStatus: 'Allowed',
          exposureAmount: 10000,
          decisionReason: 'Improving deposit consistency',
          exposureBefore: 10000,
          exposureAfter: 10000
        },
        {
          id: 'AG005',
          name: 'Vikram Patel',
          riskScore: 65,
          riskTrend: 'Stable',
          codStatus: 'Limited',
          exposureAmount: 7500,
          decisionReason: 'High-risk area assignment',
          exposureBefore: 7500,
          exposureAfter: 4500
        }
      ],
      areas: [
        {
          pincode: '110001',
          name: 'Connaught Place',
          riskLevel: 'Low',
          codPolicy: 'Standard COD'
        },
        {
          pincode: '110025',
          name: 'Karol Bagh',
          riskLevel: 'Medium',
          codPolicy: 'Limited COD'
        },
        {
          pincode: '110032',
          name: 'Lajpat Nagar',
          riskLevel: 'High',
          codPolicy: 'COD Restricted'
        },
        {
          pincode: '110048',
          name: 'Saket',
          riskLevel: 'Low',
          codPolicy: 'Standard COD'
        },
        {
          pincode: '110065',
          name: 'Rohini',
          riskLevel: 'Medium',
          codPolicy: 'Limited COD'
        }
      ]
    };
  }

  // Simulate API delay
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async getAgentData() {
    await this.delay(500);
    return { ...this.baseAgentData };
  }

  async getWarehouseData() {
    await this.delay(800);
    return JSON.parse(JSON.stringify(this.baseWarehouseData));
  }

  async getCompanyData() {
    await this.delay(800);
    return JSON.parse(JSON.stringify(this.baseCompanyData));
  }

  async simulateLateDeposit() {
    await this.delay(1500);
    
    // Create updated data simulating the impact of late deposits
    const updatedData = JSON.parse(JSON.stringify(this.baseCompanyData));
    
    // Update summary
    updatedData.summary.totalExposure = 198000; // Reduced due to restrictions
    updatedData.summary.highRiskAgents = 4; // One more agent became high risk
    updatedData.summary.restrictedAreas = 3; // One more area restricted
    
    // Update specific agents
    updatedData.agents[0].riskScore = 42; // Rajesh Kumar - increased risk
    updatedData.agents[0].riskTrend = 'Increasing';
    updatedData.agents[0].codStatus = 'Limited';
    updatedData.agents[0].exposureAmount = 7500;
    updatedData.agents[0].decisionReason = 'Late deposit detected in simulation';
    updatedData.agents[0].exposureAfter = 7500;
    
    updatedData.agents[1].riskScore = 58; // Priya Sharma - further increased
    updatedData.agents[1].exposureAmount = 3000;
    updatedData.agents[1].decisionReason = 'Multiple deposit delays in simulation';
    updatedData.agents[1].exposureAfter = 3000;
    
    updatedData.agents[3].riskScore = 48; // Sunita Devi - increased risk
    updatedData.agents[3].riskTrend = 'Increasing';
    updatedData.agents[3].codStatus = 'Limited';
    updatedData.agents[3].exposureAmount = 6000;
    updatedData.agents[3].decisionReason = 'Risk increase due to area conditions';
    updatedData.agents[3].exposureAfter = 6000;
    
    updatedData.agents[4].riskScore = 72; // Vikram Patel - became high risk
    updatedData.agents[4].riskTrend = 'Increasing';
    updatedData.agents[4].codStatus = 'Disabled';
    updatedData.agents[4].exposureAmount = 0;
    updatedData.agents[4].decisionReason = 'Exceeded risk threshold in simulation';
    updatedData.agents[4].exposureAfter = 0;
    
    // Update area risk
    updatedData.areas[0].riskLevel = 'Medium'; // Connaught Place
    updatedData.areas[0].codPolicy = 'Limited COD';
    
    updatedData.areas[3].riskLevel = 'Medium'; // Saket
    updatedData.areas[3].codPolicy = 'Limited COD';
    
    return updatedData;
  }

  async simulateAreaRisk() {
    await this.delay(1500);
    
    // Create updated data simulating increased area risk
    const updatedData = JSON.parse(JSON.stringify(this.baseCompanyData));
    
    // Update summary
    updatedData.summary.restrictedAreas = 4; // More areas restricted
    updatedData.summary.totalExposure = 220000; // Slightly reduced
    
    // Update area risks
    updatedData.areas[0].riskLevel = 'High'; // Connaught Place
    updatedData.areas[0].codPolicy = 'COD Restricted';
    
    updatedData.areas[3].riskLevel = 'High'; // Saket
    updatedData.areas[3].codPolicy = 'COD Restricted';
    
    updatedData.areas[4].riskLevel = 'High'; // Rohini
    updatedData.areas[4].codPolicy = 'COD Restricted';
    
    // Update agents in affected areas
    updatedData.agents[0].riskScore = 55;
    updatedData.agents[0].riskTrend = 'Increasing';
    updatedData.agents[0].codStatus = 'Limited';
    updatedData.agents[0].exposureAmount = 10000;
    updatedData.agents[0].decisionReason = 'Area risk increase simulation';
    
    updatedData.agents[3].riskScore = 50;
    updatedData.agents[3].riskTrend = 'Increasing';
    updatedData.agents[3].codStatus = 'Limited';
    updatedData.agents[3].exposureAmount = 8000;
    updatedData.agents[3].decisionReason = 'Area risk increase simulation';
    
    return updatedData;
  }
}

export const mockApiService = new MockApiService();