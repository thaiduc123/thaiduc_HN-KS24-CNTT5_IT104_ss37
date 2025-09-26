import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import type { Student } from "../features/students/types";

interface StudentState {
  students: Student[];
  loading: boolean;
  error: string | null;
}

const initialState: StudentState = {
  students: [],
  loading: false,
  error: null,
};

const API = "http://localhost:8080/students";
export const fetchStudents = createAsyncThunk("students/fetch", async () => {
  const res = await axios.get<Student[]>(API);
  return res.data;
});

export const addStudent = createAsyncThunk(
  "students/add",
  async (student: Omit<Student, "id">) => {
    const newStudent: Student = { ...student, id: Date.now().toString() };
    await axios.post(API, newStudent);
    return newStudent;
  }
);

export const updateStudent = createAsyncThunk(
  "students/update",
  async (student: Student) => {
    await axios.put(`${API}/${student.id}`, student);
    return student;
  }
);

export const deleteStudent = createAsyncThunk(
  "students/delete",
  async (id: string) => {
    await axios.delete(`${API}/${id}`);
    return id;
  }
);
const studentSlice = createSlice({
  name: "students",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.loading = false;
        state.students = action.payload;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Error";
      })
      .addCase(addStudent.fulfilled, (state, action) => {
        state.students.unshift(action.payload);
      })
      .addCase(updateStudent.fulfilled, (state, action) => {
        state.students = state.students.map((s) =>
          s.id === action.payload.id ? action.payload : s
        );
      })
      .addCase(
        deleteStudent.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.students = state.students.filter(
            (s) => s.id !== action.payload
          );
        }
      );
  },
});

export default studentSlice.reducer;
