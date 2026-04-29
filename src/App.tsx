/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  RotateCcw, 
  BookOpen, 
  GraduationCap, 
  ChevronDown,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// AIUB Grading Mapping
const GRADE_POINTS: Record<string, number> = {
  'A+': 4.00,
  'A': 3.75,
  'B+': 3.50,
  'B': 3.25,
  'C+': 3.00,
  'C': 2.50,
  'D+': 2.00,
  'D': 1.50,
  'F': 0.00,
};

interface Course {
  id: string;
  name: string;
  credits: number;
  grade: string;
}

export default function App() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [courseName, setCourseName] = useState('');
  const [credit, setCredit] = useState('');
  const [grade, setGrade] = useState('A+');

  // Calculations
  const stats = useMemo(() => {
    if (courses.length === 0) return { cgpa: 0, totalCredits: 0 };
    
    let totalGradePoints = 0;
    let totalCredits = 0;

    courses.forEach((c) => {
      totalGradePoints += (GRADE_POINTS[c.grade] || 0) * c.credits;
      totalCredits += c.credits;
    });

    const cgpa = totalCredits > 0 ? totalGradePoints / totalCredits : 0;
    return { 
      cgpa: parseFloat(cgpa.toFixed(2)), 
      totalCredits 
    };
  }, [courses]);

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    
    const creditNum = parseFloat(credit);
    if (!courseName.trim() || isNaN(creditNum) || creditNum <= 0) {
      alert('Please enter a valid course name and credit (greater than 0)');
      return;
    }

    const newCourse: Course = {
      id: crypto.randomUUID(),
      name: courseName,
      credits: creditNum,
      grade: grade,
    };

    setCourses([...courses, newCourse]);
    resetForm();
    setIsAdding(false);
  };

  const resetForm = () => {
    setCourseName('');
    setCredit('');
    setGrade('A+');
  };

  const deleteCourse = (id: string) => {
    setCourses(courses.filter((c) => c.id !== id));
  };

  const clearAll = () => {
    if (window.confirm('Are you sure you want to clear all courses?')) {
      setCourses([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-24">
      {/* Header / CGPA Display */}
      <header className="bg-blue-600 text-white p-6 sticky top-0 z-10 shadow-lg rounded-b-3xl">
        <div className="max-w-md mx-auto flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <GraduationCap className="w-6 h-6" />
            AIUB CGPA
          </h1>
          {courses.length > 0 && (
            <button 
              onClick={clearAll}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
              title="Clear All"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="max-w-md mx-auto bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center border border-white/20">
          <div className="text-sm font-medium opacity-80 uppercase tracking-wider mb-1">Current CGPA</div>
          <div className="text-6xl font-black mb-2 tracking-tighter">
            {stats.cgpa.toFixed(2)}
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
            <BookOpen className="w-4 h-4" />
            {stats.totalCredits} Total Credits
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto p-4 mt-2">
        <AnimatePresence mode="popLayout">
          {courses.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-20 text-center text-slate-400"
            >
              <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8" />
              </div>
              <p className="text-lg font-medium">No courses added yet</p>
              <p className="text-sm">Tap the + button to add your first course</p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {courses.map((course) => (
                <motion.div
                  key={course.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center hover:shadow-md transition-shadow group"
                >
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-800 line-clamp-1">{course.name}</h3>
                    <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                      <span className="flex items-center gap-1 font-medium text-blue-600">
                        {course.credits} Credits
                      </span>
                      <span>•</span>
                      <span className="font-medium text-slate-700">Grade: {course.grade}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-xs text-slate-400 font-medium">GP</div>
                      <div className="text-lg font-bold text-slate-800">
                        {GRADE_POINTS[course.grade].toFixed(2)}
                      </div>
                    </div>
                    <button 
                      onClick={() => deleteCourse(course.id)}
                      className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Action Button */}
      {!isAdding && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsAdding(true)}
          className="fixed bottom-8 right-8 bg-blue-600 text-white w-14 h-14 rounded-full shadow-xl flex items-center justify-center hover:bg-blue-700 transition-colors z-20"
        >
          <Plus className="w-8 h-8" />
        </motion.button>
      )}

      {/* Add Course Modal Overlay */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Add New Course</h2>
                <button 
                  onClick={() => setIsAdding(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleAddCourse} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Course Name</label>
                  <input 
                    type="text" 
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    placeholder="e.g. Physics 1"
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Credits</label>
                    <input 
                      type="number" 
                      step="0.5"
                      value={credit}
                      onChange={(e) => setCredit(e.target.value)}
                      placeholder="e.g. 3"
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Grade</label>
                    <div className="relative">
                      <select 
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl appearance-none focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                      >
                        {Object.keys(GRADE_POINTS).map(g => (
                          <option key={g} value={g}>{g} ({GRADE_POINTS[g].toFixed(2)})</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-blue-600 text-white p-4 rounded-xl font-bold text-lg hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 mt-4"
                >
                  <Plus className="w-6 h-6" />
                  Add Course
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
