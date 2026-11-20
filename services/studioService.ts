
export const studioService = {
  async processRequest(studio: string, action: string, data: any): Promise<{ success: boolean; result?: any; error?: string }> {
    try {
      const response = await fetch(`/api/studio/${studio.toLowerCase()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, data }),
      });
      return await response.json();
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
};
