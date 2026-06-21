// LocalStorage-based Firebase Auth & Database Mock
const STORAGE_KEY = 'smartlearn_profile_v1';
const DEFAULT_PROFILE = {
  name: 'Scholar Student',
  email: 'student@smartlearn.ai',
  level: 1,
  xp: 45, // starts with some initial XP to make the dashboard look active
  streak: 3, // starts with a 3-day streak
  lastActive: new Date().toDateString(),
  badges: [
    { id: 'first_steps', title: 'First Steps', description: 'Started your first learning module', icon: 'Sparkles', unlockedAt: new Date().toLocaleDateString() }
  ],
  topicsCompleted: ['Biology: Cell Structure Basic'],
  quizScores: [
    { id: 'quiz_1', subject: 'Biology', score: 80, date: new Date().toLocaleDateString(), difficulty: 'Easy' },
    { id: 'quiz_2', subject: 'Physics', score: 90, date: new Date().toLocaleDateString(), difficulty: 'Medium' }
  ],
  timeSpent: [
    { date: 'Mon', minutes: 25 },
    { date: 'Tue', minutes: 40 },
    { date: 'Wed', minutes: 15 },
    { date: 'Thu', minutes: 30 },
    { date: 'Fri', minutes: 0 } // representing today
  ]
};
export const getProfile = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PROFILE));
    return DEFAULT_PROFILE;
  }
  
  // Parse and update daily streak
  const profile = JSON.parse(data);
  const todayStr = new Date().toDateString();
  
  if (profile.lastActive !== todayStr) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();
    
    if (profile.lastActive === yesterdayStr) {
      profile.streak += 1;
      // Unlock streak badge if 5 days reached
      if (profile.streak === 5) {
        unlockBadge(profile, 'streak_master', 'Streak Master', 'Maintained a 5-day streak', 'Flame');
      }
    } else {
      profile.streak = 1; // reset streak if missed a day
    }
    profile.lastActive = todayStr;
    saveProfile(profile);
  }
  
  return profile;
};
export const saveProfile = (profile) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
};
const unlockBadge = (profile, id, title, description, icon) => {
  if (!profile.badges.some(b => b.id === id)) {
    profile.badges.push({
      id,
      title,
      description,
      icon,
      unlockedAt: new Date().toLocaleDateString()
    });
  }
};
export const addXP = (amount) => {
  const profile = getProfile();
  profile.xp += amount;
  
  // Calculate Level (100 XP per level)
  const xpNeeded = profile.level * 100;
  if (profile.xp >= xpNeeded) {
    profile.xp -= xpNeeded;
    profile.level += 1;
    unlockBadge(profile, `level_${profile.level}`, `Level ${profile.level} Achiever`, `Reached Level ${profile.level}!`, `Award`);
  }
  
  // Unlock badge for reaching 200 XP total
  if (profile.level >= 2) {
    unlockBadge(profile, 'xp_milestone', 'XP Pioneer', 'Gained over 200 XP total', 'TrendingUp');
  }
  saveProfile(profile);
  return getProfile();
};
export const addQuizScore = (subject, score, difficulty) => {
  const profile = getProfile();
  const newQuiz = {
    id: 'quiz_' + Date.now(),
    subject,
    score,
    date: new Date().toLocaleDateString(),
    difficulty
  };
  profile.quizScores.push(newQuiz);
  
  // Badge unlock conditions
  if (score === 100) {
    unlockBadge(profile, 'perfect_score', 'Perfect Score', 'Scored 100% on any quiz', 'Trophy');
  }
  if (profile.quizScores.length >= 5) {
    unlockBadge(profile, 'quiz_veteran', 'Quiz Veteran', 'Completed 5 quizzes', 'CheckCircle2');
  }
  // Award XP for completing quiz: 20 XP for passing, + extra based on score
  let xpAwarded = 15;
  if (score >= 80) xpAwarded += 15;
  if (score === 100) xpAwarded += 20;
  profile.xp += xpAwarded;
  // Level Up check
  const xpNeeded = profile.level * 100;
  if (profile.xp >= xpNeeded) {
    profile.xp -= xpNeeded;
    profile.level += 1;
    unlockBadge(profile, `level_${profile.level}`, `Level ${profile.level} Achiever`, `Reached Level ${profile.level}!`, `Award`);
  }
  saveProfile(profile);
  return { profile: getProfile(), xpAwarded };
};
export const completeTopic = (topicName) => {
  const profile = getProfile();
  if (!profile.topicsCompleted.includes(topicName)) {
    profile.topicsCompleted.push(topicName);
    profile.xp += 30; // 30 XP for completing a topic
    
    // Check level up
    const xpNeeded = profile.level * 100;
    if (profile.xp >= xpNeeded) {
      profile.xp -= xpNeeded;
      profile.level += 1;
      unlockBadge(profile, `level_${profile.level}`, `Level ${profile.level} Achiever`, `Reached Level ${profile.level}!`, `Award`);
    }
    if (profile.topicsCompleted.length >= 3) {
      unlockBadge(profile, 'knowledge_seeker', 'Knowledge Seeker', 'Completed 3 topics', 'BookOpen');
    }
    saveProfile(profile);
  }
  return getProfile();
};
export const trackTime = (minutes) => {
  const profile = getProfile();
  const todayDay = new Date().toLocaleDateString('en-US', { weekday: 'short' }); // "Mon", "Tue" etc.
  
  const dayIndex = profile.timeSpent.findIndex(item => item.date === todayDay);
  if (dayIndex !== -1) {
    profile.timeSpent[dayIndex].minutes += minutes;
  } else {
    // If not in the pre-defined list, push or adjust the oldest
    profile.timeSpent.push({ date: todayDay, minutes });
    if (profile.timeSpent.length > 5) {
      profile.timeSpent.shift(); // keep last 5 days
    }
  }
  
  saveProfile(profile);
  return getProfile();
};