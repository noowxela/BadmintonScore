import React, { useState, useEffect, useRef, startTransition } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { askConfirm } from '../ui/confirm';
import { applyGameToTie } from '../domain/teamTie';
import { toScoreboardMatch } from '../domain/matchShape';
import { recordKnockoutResult } from '../domain/knockoutResult';
import { setGame, slotOnBoard } from '../domain/openGames';
import { createId } from '../domain/ids';
import {
  finishOpenTeamMatch, isListedInUpcoming, isStarted, linkOpenTeamMatch, putInUpcoming, setOpenTeamMatch
} from '../domain/teamMatches';
import {
  saveMatch, saveCurrentMatch, getCurrentMatch, clearCurrentMatch,
  saveTeamMatch, saveCurrentTeamMatch, getCurrentTeamMatch, clearCurrentTeamMatch,
  saveTeamMatchConfig, getTeamMatchConfigs, deleteTeamMatchConfig, saveKnockoutTournament,
  ensurePlayer, syncPlayersFromHistory, migrateStoredData
} from '../utils/storage';
import { matchToScoreboard } from '../utils/bracket';
import { applyTieResult } from '../utils/league';
import { getTournament, tieFromBracketMatch } from '../data/laksaBowl50';

import { MatchSessionContext } from './sessionContext';

const loadOpenTeamMatch = () => {
  const savedTeamMatch = getCurrentTeamMatch();
  if (savedTeamMatch?.league?.tieId) {
    clearCurrentTeamMatch();
    return null;
  }
  if (!savedTeamMatch?.matches) return null;
  return {
    ...savedTeamMatch,
    scoreA: Number(savedTeamMatch.scoreA) || 0,
    scoreB: Number(savedTeamMatch.scoreB) || 0
  };
};

export const MatchSessionProvider = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [openGames, setOpenGames] = useState(() => ({ standalone: getCurrentMatch(), team: null }));
  const boardSlot = slotOnBoard(openGames);
  const activeMatch = openGames[boardSlot];
  const isTeamGame = boardSlot === 'team';
  const standaloneMatch = openGames.standalone;
  const [teamMatches, setTeamMatches] = useState(() => {
    const upcoming = getTeamMatchConfigs();
    return setOpenTeamMatch({ open: null, upcoming }, linkOpenTeamMatch(loadOpenTeamMatch(), upcoming));
  });
  const { open: activeTeamMatch, upcoming: savedConfigs } = teamMatches;
  const resumedSession = useRef(false);

  // boardSlot is the one this render drew: a late tap must not reach the other game
  const setGameOnBoard = (game) => setOpenGames(games => setGame(games, boardSlot, game));
  const closeGameOnBoard = () => setGameOnBoard(null);
  const leaveTeamGame = () => setOpenGames(games => setGame(games, 'team', null));

  // Changes the open team match. A late call must not bring back one that was closed.
  const updateTeamMatch = (change) => setTeamMatches(state => (
    state.open ? setOpenTeamMatch(state, change(state.open)) : state
  ));

  // Opening another team match, or closing this one, also closes the game played in it
  const setActiveTeamMatch = (teamMatch) => {
    leaveTeamGame();
    setTeamMatches(state => setOpenTeamMatch(state, teamMatch));
  };

  useEffect(() => {
    migrateStoredData();
    syncPlayersFromHistory();
    if (resumedSession.current) return;
    resumedSession.current = true;
    if (location.pathname !== '/') return;
    if (activeMatch) navigate('/match');
    else if (activeTeamMatch) navigate('/team-dashboard');
  }, [activeMatch, activeTeamMatch, location.pathname, navigate]);

  useEffect(() => {
    if (standaloneMatch) {
      saveCurrentMatch(standaloneMatch);
    }
  }, [standaloneMatch]);

  useEffect(() => {
    if (!activeTeamMatch) return;
    if (activeTeamMatch.league?.tieId) {
      clearCurrentTeamMatch();
      return;
    }
    saveCurrentTeamMatch(activeTeamMatch);
    if (isListedInUpcoming(activeTeamMatch)) saveTeamMatchConfig(activeTeamMatch);
  }, [activeTeamMatch]);

  // Quick Match Handlers
  const handleStartMatch = (matchData) => {
    setOpenGames({ standalone: matchData, team: null });
    navigate('/match');
  };

  const handleResumeMatch = () => {
    leaveTeamGame();
    navigate('/match');
  };

  const handleScoreChange = (match) => {
    // A late call must not bring back a match that was saved or ended
    setGameOnBoard(match);
  };

  const handlePlayKnockoutMatch = (tournament, event, match) => {
    if (tournament.format === 'league-knockout' || event.format === 'team-tie') {
      const tie = tieFromBracketMatch(tournament, event, match);
      if (!tie) return;
      setActiveTeamMatch(tie);
      navigate('/team-dashboard');
      return;
    }

    const matchData = {
      ...matchToScoreboard(event, match),
      knockout: {
        tournamentId: tournament.id,
        eventId: event.id,
        matchId: match.id,
        roundName: match.roundName
      }
    };
    setOpenGames({ standalone: matchData, team: null });
    navigate('/match');
  };

  const handleOpenLeagueTie = (tie) => {
    setActiveTeamMatch({
      ...tie,
      league: {
        ...(tie.league || {}),
        tournamentId: tie.league?.tournamentId,
        tieId: tie.id,
        viewOnly: tie.status === 'completed'
      }
    });
    navigate('/team-dashboard');
  };

  const handleKnockoutMatchComplete = (finalMatchData) => {
    const info = finalMatchData.knockout;
    const tournament = getTournament(info.tournamentId);
    if (!tournament) {
      clearCurrentMatch();
      closeGameOnBoard();
      navigate('/');
      return;
    }

    const eventIndex = tournament.events.findIndex(event => event.id === info.eventId);
    if (eventIndex < 0) {
      navigate(`/knockout/${tournament.id}`);
      return;
    }

    saveKnockoutTournament(recordKnockoutResult(tournament, {
      eventId: info.eventId,
      matchId: info.matchId,
      score1: finalMatchData.score1,
      score2: finalMatchData.score2,
      history: finalMatchData.history
    }));
    clearCurrentMatch();
    closeGameOnBoard();
    navigate(`/knockout/${tournament.id}`);
  };

  const handleMatchComplete = (finalMatchData) => {
    if (finalMatchData?.knockout) {
      handleKnockoutMatchComplete(finalMatchData);
      return;
    }
    if (isTeamGame) {
      // Same transition as navigate, so an unfinished Quick Match does not flash on the board
      startTransition(() => setActiveTeamMatch(applyGameToTie(activeTeamMatch, finalMatchData)));
      navigate('/team-dashboard');
    } else {
      saveMatch(finalMatchData);
      clearCurrentMatch();
      closeGameOnBoard();
      navigate('/history');
    }
  };

  const handleCancelMatch = async () => {
    const confirmed = await askConfirm('Are you sure you want to cancel the current match? Progress will be lost.');
    if (confirmed) {
      if (activeMatch?.knockout) {
        const tournamentId = activeMatch.knockout.tournamentId;
        clearCurrentMatch();
        closeGameOnBoard();
        navigate(`/knockout/${tournamentId}`);
      } else if (isTeamGame) {
        startTransition(closeGameOnBoard);
        navigate('/team-dashboard');
      } else {
        clearCurrentMatch();
        closeGameOnBoard();
        navigate('/');
      }
    }
  };

  // Team Match Handlers
  const handleStartTeamMatch = (teamMatchData) => {
    // The id keeps this match and its entry in "Upcoming Team Matches" together
    // Ensure scores are numbers
    const sanitizedData = {
      ...teamMatchData,
      id: teamMatchData.id || createId(),
      scoreA: Number(teamMatchData.scoreA) || 0,
      scoreB: Number(teamMatchData.scoreB) || 0
    };
    setActiveTeamMatch(sanitizedData);
    navigate('/team-dashboard');
  };

  const handleSaveDraft = (teamMatchData) => {
    if (!teamMatchData.league) {
      const draft = { ...teamMatchData, id: teamMatchData.id || createId() };
      saveTeamMatchConfig(draft);
      setTeamMatches(state => ({ ...state, upcoming: putInUpcoming(state.upcoming, draft) }));
    }
    // An older copy left here would replace the saved draft on the next load
    clearCurrentTeamMatch();
    setActiveTeamMatch(null);
    navigate('/');
  };

  const handleLoadDraft = (config) => {
    setActiveTeamMatch(config);
    // If the config has matches with status (active match), go to dashboard
    // Otherwise, go to config page for editing
    if (isStarted(config)) {
      navigate('/team-dashboard');
    } else {
      navigate('/team-config');
    }
  };

  const handlePlayTeamMatchGame = (index) => {
    if (activeTeamMatch?.league?.viewOnly) return;
    const matchData = toScoreboardMatch(activeTeamMatch.matches[index]);

    // Update current index in team match
    updateTeamMatch(prev => ({ ...prev, currentMatchIndex: index }));
    setOpenGames(games => ({ ...games, team: matchData }));
    navigate('/match');
  };

  const handleFinishTeamMatch = () => {
    const league = activeTeamMatch?.league;
    if (league?.matchId && league?.tournamentId) {
      const tournament = getTournament(league.tournamentId);
      if (tournament) {
        saveKnockoutTournament(recordKnockoutResult(tournament, {
          eventId: league.eventId,
          matchId: league.matchId,
          score1: activeTeamMatch.scoreA,
          score2: activeTeamMatch.scoreB
        }));
      }
      clearCurrentTeamMatch();
      setActiveTeamMatch(null);
      navigate(`/knockout/${league.tournamentId}`);
      return;
    }

    if (league?.viewOnly && league?.tieId) {
      clearCurrentTeamMatch();
      setActiveTeamMatch(null);
      navigate(`/league/${league.tournamentId}`);
      return;
    }

    if (league?.tieId && league?.tournamentId) {
      const tournament = getTournament(league.tournamentId);
      if (tournament) {
        saveKnockoutTournament(applyTieResult(tournament, league.tieId, activeTeamMatch));
      }
      clearCurrentTeamMatch();
      setActiveTeamMatch(null);
      navigate(`/league/${league.tournamentId}`);
      return;
    }

    if (league?.tournamentId) {
      clearCurrentTeamMatch();
      setActiveTeamMatch(null);
      navigate(`/league/${league.tournamentId}`);
      return;
    }

    saveTeamMatch(activeTeamMatch);
    clearCurrentTeamMatch();
    if (activeTeamMatch.id) deleteTeamMatchConfig(activeTeamMatch.id);
    leaveTeamGame();
    setTeamMatches(finishOpenTeamMatch);
    navigate('/history');
  };

  const handleScheduleChange = (schedule) => {
    updateTeamMatch(prev => ({ ...prev, schedule }));
  };

  const handleAddPlayer = (teamId, playerName) => {
    if (!activeTeamMatch) return;
    ensurePlayer(playerName);
    updateTeamMatch(prev => {
      const teamKey = teamId === 'A' ? 'teamA' : 'teamB';
      return {
        ...prev,
        [teamKey]: {
          ...prev[teamKey],
          players: [...prev[teamKey].players, playerName]
        }
      };
    });
  };

  const value = {
    activeMatch, isTeamGame, standaloneMatch, activeTeamMatch, savedConfigs, setActiveTeamMatch,
    handleStartMatch, handleResumeMatch, handleScoreChange, handlePlayKnockoutMatch, handleOpenLeagueTie,
    handleMatchComplete, handleCancelMatch, handleStartTeamMatch,
    handleSaveDraft, handleLoadDraft, handlePlayTeamMatchGame,
    handleFinishTeamMatch, handleScheduleChange, handleAddPlayer
  };

  return <MatchSessionContext.Provider value={value}>{children}</MatchSessionContext.Provider>;
};

