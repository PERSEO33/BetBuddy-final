import api from './api';
import { dbService } from './databaseService';

export const soccerService = {
  async getMatches() {
    try {
      const response = await api.get('/api/matches');
      return response.data;
    } catch (e) {
      return [
        { id: 1, home: 'Real Madrid', away: 'FC Barcelona', status: 'live', minute: 42, homeScore: 1, awayScore: 0, jornada: 34 },
        { id: 2, home: 'Atlético Madrid', away: 'Girona FC', status: 'pending', time: new Date().toISOString(), jornada: 34 }
      ];
    }
  },

  async getMatchDetail(id: number) {
    const response = await api.get(`/api/matches/${id}`);
    return response.data;
  },

  async getStandings() {
    try {
      const response = await api.get('/api/league/standings');
      const standings = response.data;

      await dbService.saveTeams(standings);
      return standings;
    } catch (e) {
      console.warn('API error, loading from SQLite cache');
      const cached = await dbService.getTeams();
      if (cached && cached.length > 0) return cached;
      
      // Datos de emergencia si todo falla (para que no se vea vacío)
      return [
        { name: 'Real Madrid', strength: 92, pts: 85, pg: 26, pe: 7, pp: 1, pj: 34 },
        { name: 'FC Barcelona', strength: 90, pts: 78, pg: 24, pe: 6, pp: 4, pj: 34 },
        { name: 'Atlético Madrid', strength: 88, pts: 71, pg: 22, pe: 5, pp: 7, pj: 34 },
        { name: 'Girona FC', strength: 85, pts: 68, pg: 21, pe: 5, pp: 8, pj: 34 }
      ];
    }
  },

  async getTeamPlayers(teamName: string) {
    try {
      const response = await api.get(`/api/teams/${teamName}/players`);
      const players = response.data;

      await dbService.savePlayers(players);
      return players;
    } catch (e) {
      console.warn('API error, loading from SQLite cache');
      return await dbService.getPlayersByTeam(teamName);
    }
  },

  async getLeaderboard() {
    try {
      const response = await api.get('/api/leaderboard');
      return response.data;
    } catch (e) {
      return [
        { id: 1, username: 'Justo (Pro)', points: 150, avatar: '' },
        { id: 2, username: 'Ninja Apostador', points: 125, avatar: '' }
      ];
    }
  },

  async getTopScorers() {
    try {
      const response = await api.get('/api/players/top-scorers');
      return response.data;
    } catch (e) {
      return [
        { id: 101, name: 'Robert Lewandowski', goals: 18, team_name: 'FC Barcelona' },
        { id: 102, name: 'Jude Bellingham', goals: 16, team_name: 'Real Madrid' }
      ];
    }
  },

  async getLeagueResults(jornada: number) {
    const response = await api.get(`/api/league/results/${jornada}`);
    return response.data;
  },

  async getSimulationState() {
    const response = await api.get('/api/simulation/state');
    return response.data;
  }
};
