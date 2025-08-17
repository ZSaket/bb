const axios = require('axios');

class AirtableService {
  constructor(accessToken) {
    this.accessToken = accessToken;
    this.baseURL = 'https://api.airtable.com/v0';
    this.api = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });
  }

  async getBases() {
    try {
      const response = await this.api.get('/meta/bases');
      return response.data.bases;
    } catch (error) {
      console.error('Airtable getBases error:', error.response?.data || error.message);
      throw new Error('Failed to fetch bases from Airtable');
    }
  }

  async getBaseTables(baseId) {
    try {
      const response = await this.api.get(`/meta/bases/${baseId}/tables`);
      return response.data.tables;
    } catch (error) {
      console.error('Airtable getTables error:', error.response?.data || error.message);
      throw new Error('Failed to fetch tables from Airtable');
    }
  }

  async getTableFields(baseId, tableId) {
    try {
      const response = await this.api.get(`/meta/bases/${baseId}/tables`);
      const table = response.data.tables.find(t => t.id === tableId);
      return table ? table.fields : [];
    } catch (error) {
      console.error('Airtable getTableFields error:', error.response?.data || error.message);
      throw new Error('Failed to fetch table fields from Airtable');
    }
  }

  async createRecord(baseId, tableId, fields) {
    try {
      const response = await this.api.post(`/${baseId}/${tableId}`, { fields });
      return response.data;
    } catch (error) {
      console.error('Airtable createRecord error:', error.response?.data || error.message);
      throw new Error('Failed to create record in Airtable');
    }
  }

  async getRecords(baseId, tableId, options = {}) {
    try {
      const params = new URLSearchParams();
      if (options.maxRecords) params.append('maxRecords', options.maxRecords);
      if (options.view) params.append('view', options.view);
      if (options.filterByFormula) params.append('filterByFormula', options.filterByFormula);

      const response = await this.api.get(`/${baseId}/${tableId}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Airtable getRecords error:', error.response?.data || error.message);
      throw new Error('Failed to fetch records from Airtable');
    }
  }

  async uploadAttachment(baseId, tableId, recordId, fieldName, fileUrl) {
    try {
      const response = await this.api.patch(`/${baseId}/${tableId}/${recordId}`, {
        fields: {
          [fieldName]: [{ url: fileUrl }]
        }
      });
      return response.data;
    } catch (error) {
      console.error('Airtable uploadAttachment error:', error.response?.data || error.message);
      throw new Error('Failed to upload attachment to Airtable');
    }
  }
}

module.exports = AirtableService;