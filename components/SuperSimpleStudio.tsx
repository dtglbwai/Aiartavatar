import React, { useState } from 'react';

const courses = [
  { id: 'html', title: 'HTML Course', lessons: 10 },
  { id: 'css', title: 'CSS Course', lessons: 15 },
  { id: 'js', title: 'JavaScript Course', lessons: 20 },
];

const SuperSimpleStudio: React.FC = () => {
  const [selectedCourse, setSelectedCourse] = useState(courses[0]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">SuperSimple Learning</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 border-r border-gray-700 pr-6">
          <h2 className="text-xl font-semibold mb-4">Courses</h2>
          {courses.map(course => (
            <button
              key={course.id}
              onClick={() => setSelectedCourse(course)}
              className={`block w-full p-3 mb-2 rounded ${selectedCourse.id === course.id ? 'bg-blue-600' : 'bg-gray-800'}`}
            >
              {course.title}
            </button>
          ))}
        </div>
        <div className="md:col-span-2">
          <h2 className="text-xl font-semibold mb-4">{selectedCourse.title}</h2>
          <div className="aspect-video bg-gray-700 rounded flex items-center justify-center text-gray-400">
            Video Placeholder
          </div>
          <div className="mt-4">
            <p>Lesson progression tracker here.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperSimpleStudio;
