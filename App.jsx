// frontend/src/App.jsx

import { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000';

function App() {
  const [habits, setHabits] = useState([]);
  const [checkinsByHabit, setCheckinsByHabit] = useState({});
  const [newHabit, setNewHabit] = useState('');
  const [loading, setLoading] = useState(true);

  // Returns today's date as YYYY-MM-DD
  function getToday() {
    return new Date().toISOString().split('T')[0];
  }

  // Returns the last 7 calendar days (today included)
  function getLastSevenDays() {
    const days = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      days.push({
        full: date.toISOString().split('T')[0],
        day: date.getDate(),
      });
    }

    return days;
  }

  // Fetch habits and all their check-in dates
  async function refreshAll() {
    try {
      const habitResponse = await fetch(`${API_URL}/habits`);
      const habitData = await habitResponse.json();

      setHabits(habitData);

      const checkinMap = {};

      for (const habit of habitData) {
        try {
          const response = await fetch(
            `${API_URL}/habits/${habit.id}/checkins`
          );

          const dates = await response.json();

          checkinMap[habit.id] = dates;
        } catch (error) {
          console.error(error);
        }
      }

      setCheckinsByHabit(checkinMap);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshAll();
  }, []);

  async function addHabit() {
    const name = newHabit.trim();

    if (!name) return;

    try {
      await fetch(`${API_URL}/habits`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name }),
      });

      setNewHabit('');
      refreshAll();
    } catch (error) {
      console.error(error);
    }
  }

  async function checkInHabit(id) {
    try {
      await fetch(`${API_URL}/habits/${id}/checkin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      refreshAll();
    } catch (error) {
      console.error(error);
    }
  }

  async function deleteHabit(id) {
    try {
      await fetch(`${API_URL}/habits/${id}`, {
        method: 'DELETE',
      });

      refreshAll();
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="container">
      <h1>🔥 Habit Tracker</h1>

      <div className="new-habit-card">
        <div className="input-row">
          <input
            type="text"
            placeholder="e.g. Drink 2L water"
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                addHabit();
              }
            }}
          />

          <button onClick={addHabit}>
            Add Habit
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading your habits...</p>
      ) : habits.length === 0 ? (
        <p>No habits yet. Add one above to get started!</p>
      ) : (
        habits.map((habit) => {
          const today = getToday();

          const dates = checkinsByHabit[habit.id] || [];

          const checkedToday = dates.includes(today);

          return (
            <div
              className="habit-card"
              key={habit.id}
            >
              <h3>{habit.name}</h3>

              {habit.streak > 0 ? (
                <p className="streak active">
                  🔥 {habit.streak} day streak
                </p>
              ) : (
                <p className="streak">
                  No streak yet — check in today!
                </p>
              )}

              <button
                className="checkin-btn"
                disabled={checkedToday}
                onClick={() => checkInHabit(habit.id)}
              >
                {checkedToday
                  ? '✅ Checked in today'
                  : 'Check In'}
              </button>

              <div className="history">
                {getLastSevenDays().map((day) => (
                  <div
                    key={day.full}
                    className={
                      dates.includes(day.full)
                        ? 'day-box done'
                        : 'day-box'
                    }
                  >
                    {day.day}
                  </div>
                ))}
              </div>

              <button
                className="delete-btn"
                onClick={() => deleteHabit(habit.id)}
              >
                Delete Habit
              </button>
            </div>
          );
        })
      )}
    </div>
  );
}

export default App;