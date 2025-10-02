import { createSlice, createAsyncThunk, nanoid } from '@reduxjs/toolkit';

const loadState = () => {
  try {
    const serializedState = localStorage.getItem('users');
    if (serializedState === null) {
      return {
        list: [],
        status: 'idle',
        error: null,
      };
    }
    return {
      list: JSON.parse(serializedState),
      status: 'idle',
      error: null,
    };
  } catch (err) {
    console.error("Error loading state from localStorage:", err);
    return {
      list: [],
      status: 'idle',
      error: null,
    };
  }
};

const saveState = (usersList) => { 
  try {
    const serializedState = JSON.stringify(usersList);
    localStorage.setItem('users', serializedState);
  } catch (err) {
    console.error("Error saving state to localStorage:", err);
  }
};

export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async (_, { rejectWithValue, getState }) => {
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/users');
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch users: ${response.status} ${response.statusText} - ${errorText}`);
      }
      const apiData = await response.json();

      const currentLocalUsers = getState().users.list;
      
      const newUsersToAdd = apiData.filter(apiUser => 
        !currentLocalUsers.some(localUser => String(localUser.id) === String(apiUser.id))
      );

      const finalUsers = [...currentLocalUsers, ...newUsersToAdd];
      
      saveState(finalUsers); 
      return finalUsers;
    } catch (error) {
      console.error("Error in fetchUsers:", error);
      return rejectWithValue(error.message);
    }
  }
);


export const createUser = createAsyncThunk(
  'users/createUser',
  async (newUser, { rejectWithValue, getState }) => {
    try {
      const newId = newUser.id || nanoid();
      const simulatedUser = {
        id: newId,
        ...newUser,
      };

      const currentUsers = getState().users.list;
      const updatedUsers = [simulatedUser, ...currentUsers]; 
      saveState(updatedUsers); 
      return simulatedUser;
    } catch (error) {
      console.error("Error in createUser:", error);
      return rejectWithValue(error.message);
    }
  }
);

export const updateUser = createAsyncThunk(
  'users/updateUser',
  async ({ id, updatedUser }, { rejectWithValue, getState }) => {
    try {
      const currentUsers = getState().users.list;
      const existingUserIndex = currentUsers.findIndex(user => String(user.id) === String(id));

      if (existingUserIndex === -1) {
        throw new Error(`Përdoruesi me ID ${id} nuk u gjet.`); 
      }
      
      const updatedUsers = [...currentUsers];
      updatedUsers[existingUserIndex] = { ...updatedUsers[existingUserIndex], ...updatedUser };

      saveState(updatedUsers); 

      return updatedUsers[existingUserIndex]; 
    } catch (error) {
      console.error("Error in updateUser:", error);
      return rejectWithValue(error.message); 
    }
  }
);

export const deleteUser = createAsyncThunk(
  'users/deleteUser',
  async (userId, { rejectWithValue, getState }) => {
    try {
      const currentUsers = getState().users.list;
      const updatedUsers = currentUsers.filter(user => String(user.id) !== String(userId)); 

      saveState(updatedUsers); 

      return userId;
    } catch (error) {
      console.error("Error in deleteUser:", error);
      return rejectWithValue(error.message);
    }
  }
);

const userSlice = createSlice({
  name: 'users',
  initialState: loadState(), 
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload; 
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to fetch users.';
      })
      .addCase(createUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list.unshift(action.payload); 
      })
      .addCase(createUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to create user.';
      })
      .addCase(updateUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const updatedUser = action.payload; 
        const existingUserIndex = state.list.findIndex(user => String(user.id) === String(updatedUser.id));
        if (existingUserIndex !== -1) {
          state.list[existingUserIndex] = updatedUser; 
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to update user.';
      })
      .addCase(deleteUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = state.list.filter(user => String(user.id) !== String(action.payload)); 
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to delete user.';
      });
  },
});

export default userSlice.reducer;
