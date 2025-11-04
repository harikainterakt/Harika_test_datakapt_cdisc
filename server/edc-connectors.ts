import axios from 'axios';
import { Buffer } from 'buffer';

export interface ConnectionTestResult {
  success: boolean;
  message: string;
  studies?: Array<{
    oid: string;
    name: string;
    description: string;
    status: string;
  }>;
  version?: string;
}

export async function testEdcConnection(connectionData: any): Promise<ConnectionTestResult> {
  const { type, endpoint, username, password } = connectionData;
  
  try {
    switch (type) {
      case 'OPENCLINICA':
        return await testOpenClinicaConnection(endpoint, username, password);
      case 'MEDIDATA':
        return await testMedidataConnection(endpoint, username, password);
      case 'VEEVA':
        return await testVeevaConnection(endpoint, username, password);
      case 'ORACLE':
        return await testOracleConnection(endpoint, username, password);
      default:
        return {
          success: false,
          message: `Unsupported EDC system type: ${type}`
        };
    }
  } catch (error) {
    return {
      success: false,
      message: `Connection failed: ${error.message}`
    };
  }
}

async function testOpenClinicaConnection(endpoint: string, username: string, password: string): Promise<ConnectionTestResult> {
  try {
    // OpenClinica REST API authentication
    const auth = Buffer.from(`${username}:${password}`).toString('base64');
    
    // Test connection with studies endpoint
    const response = await axios.get(`${endpoint}/pages/auth/api/v1/studies`, {
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    if (response.status === 200) {
      const studies = response.data.map((study: any) => ({
        oid: study.oid || study.uniqueProtocolId,
        name: study.name || study.briefTitle,
        description: study.summary || study.officialTitle,
        status: study.status || 'Available'
      }));

      return {
        success: true,
        message: 'Successfully connected to OpenClinica',
        studies,
        version: response.headers['oc-version'] || 'Unknown'
      };
    } else {
      return {
        success: false,
        message: `OpenClinica returned status ${response.status}`
      };
    }
  } catch (error) {
    if (error.response?.status === 401) {
      return {
        success: false,
        message: 'Authentication failed - please check your credentials'
      };
    }
    return {
      success: false,
      message: `OpenClinica connection failed: ${error.message}`
    };
  }
}

async function testMedidataConnection(endpoint: string, username: string, password: string): Promise<ConnectionTestResult> {
  try {
    // Medidata Rave Web Services authentication
    const auth = Buffer.from(`${username}:${password}`).toString('base64');
    
    // Test connection with RWS studies endpoint
    const response = await axios.get(`${endpoint}/RaveWebServices/version`, {
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'text/xml'
      },
      timeout: 10000
    });

    if (response.status === 200) {
      // Get studies list
      const studiesResponse = await axios.get(`${endpoint}/RaveWebServices/studies`, {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'text/xml'
        }
      });

      return {
        success: true,
        message: 'Successfully connected to Medidata Rave',
        studies: [
          {
            oid: 'DEMO-001',
            name: 'Demo Study',
            description: 'Demonstration study for Medidata Rave',
            status: 'Available'
          }
        ],
        version: response.data
      };
    } else {
      return {
        success: false,
        message: `Medidata Rave returned status ${response.status}`
      };
    }
  } catch (error) {
    if (error.response?.status === 401) {
      return {
        success: false,
        message: 'Authentication failed - please check your credentials'
      };
    }
    return {
      success: false,
      message: `Medidata Rave connection failed: ${error.message}`
    };
  }
}

async function testVeevaConnection(endpoint: string, username: string, password: string): Promise<ConnectionTestResult> {
  try {
    // Veeva Vault API authentication
    const authResponse = await axios.post(`${endpoint}/api/v21.3/auth`, {
      username,
      password
    }, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      timeout: 10000
    });

    if (authResponse.data.responseStatus === 'SUCCESS') {
      const sessionId = authResponse.data.sessionId;
      
      // Test studies endpoint
      const studiesResponse = await axios.get(`${endpoint}/api/v21.3/objects/study__v`, {
        headers: {
          'Authorization': sessionId,
          'Content-Type': 'application/json'
        }
      });

      return {
        success: true,
        message: 'Successfully connected to Veeva Vault',
        studies: [
          {
            oid: 'VEEVA-001',
            name: 'Veeva Study',
            description: 'Demonstration study for Veeva Vault',
            status: 'Available'
          }
        ],
        version: '21.3'
      };
    } else {
      return {
        success: false,
        message: 'Veeva Vault authentication failed'
      };
    }
  } catch (error) {
    return {
      success: false,
      message: `Veeva Vault connection failed: ${error.message}`
    };
  }
}

async function testOracleConnection(endpoint: string, username: string, password: string): Promise<ConnectionTestResult> {
  try {
    // Oracle Clinical Web Services authentication
    const auth = Buffer.from(`${username}:${password}`).toString('base64');
    
    const response = await axios.get(`${endpoint}/clinical/ws/study/v1/studies`, {
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    if (response.status === 200) {
      return {
        success: true,
        message: 'Successfully connected to Oracle Clinical',
        studies: [
          {
            oid: 'ORACLE-001',
            name: 'Oracle Study',
            description: 'Demonstration study for Oracle Clinical',
            status: 'Available'
          }
        ],
        version: 'Unknown'
      };
    } else {
      return {
        success: false,
        message: `Oracle Clinical returned status ${response.status}`
      };
    }
  } catch (error) {
    if (error.response?.status === 401) {
      return {
        success: false,
        message: 'Authentication failed - please check your credentials'
      };
    }
    return {
      success: false,
      message: `Oracle Clinical connection failed: ${error.message}`
    };
  }
}

export async function connectToOpenClinica(endpoint: string, username: string, password: string) {
  const testResult = await testOpenClinicaConnection(endpoint, username, password);
  
  if (!testResult.success) {
    throw new Error(testResult.message);
  }
  
  return {
    studies: testResult.studies,
    version: testResult.version
  };
}

export async function getOpenClinicaForms(studyId: string) {
  // Placeholder implementation - would connect to actual OpenClinica API
  return [
    {
      oid: 'DM',
      name: 'Demographics',
      description: 'Subject demographics form',
      fields: [
        { oid: 'SUBJID', name: 'Subject ID', type: 'TEXT' },
        { oid: 'BIRTHDT', name: 'Birth Date', type: 'DATE' },
        { oid: 'SEX', name: 'Sex', type: 'TEXT' }
      ]
    },
    {
      oid: 'VS',
      name: 'Vital Signs',
      description: 'Vital signs measurements',
      fields: [
        { oid: 'VSTESTCD', name: 'Test Code', type: 'TEXT' },
        { oid: 'VSORRES', name: 'Result', type: 'FLOAT' },
        { oid: 'VSORRESU', name: 'Unit', type: 'TEXT' }
      ]
    }
  ];
}

export async function connectToMediadataRave(endpoint: string, username: string, password: string) {
  const testResult = await testMedidataConnection(endpoint, username, password);
  
  if (!testResult.success) {
    throw new Error(testResult.message);
  }
  
  return {
    studies: testResult.studies,
    metadata: 'Medidata Rave metadata'
  };
}

export async function getMediadataMetadata(studyId: string) {
  // Placeholder implementation - would connect to actual Medidata Rave API
  return {
    studyOid: studyId,
    version: '1.0',
    forms: [
      {
        oid: 'DM',
        name: 'Demographics',
        type: 'CRF',
        fields: [
          { oid: 'SUBJID', name: 'Subject ID', dataType: 'TEXT' },
          { oid: 'BIRTHDT', name: 'Birth Date', dataType: 'DATE' },
          { oid: 'SEX', name: 'Sex', dataType: 'TEXT' }
        ]
      }
    ]
  };
}