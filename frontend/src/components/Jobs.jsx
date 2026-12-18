import React from 'react'
import { matchesJobQuery } from '../lib/jobSearch.js'
import FilterCard from './FilterCard'
import Job from './Job';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';

const Jobs = () => {
    const { allJobs, searchedQuery } = useSelector(store => store.job);
    const filterJobs = allJobs.filter(job => matchesJobQuery(job, searchedQuery));

    return (
        <div className='min-h-screen bg-gray-50/50'>
            {/* Page Header */}
            <div className='bg-white border-b border-gray-100'>
                <div className='max-w-7xl mx-auto px-6 py-8'>
                    <h1 className='text-3xl font-black text-gray-900'>Browse Jobs</h1>
                    <p className='text-gray-500 mt-1'>
                        {filterJobs.length} {filterJobs.length === 1 ? 'job' : 'jobs'} available
                        {searchedQuery && <span className='text-purple-600'> for "{searchedQuery}"</span>}
                    </p>
                </div>
            </div>

            <div className='max-w-7xl mx-auto px-6 py-8'>
                <div className='flex gap-6'>
                    {/* Sidebar Filter */}
                    <div className='w-64 flex-shrink-0'>
                        <FilterCard />
                    </div>

                    {/* Job Grid */}
                    <div className='flex-1'>
                        {filterJobs.length <= 0 ? (
                            <div className='flex flex-col items-center justify-center h-80 bg-white rounded-2xl border border-gray-100'>
                                <div className='p-4 bg-gray-50 rounded-2xl mb-4'>
                                    <Search size={32} className='text-gray-300' />
                                </div>
                                <p className='text-gray-900 font-bold text-lg'>No jobs found</p>
                                <p className='text-gray-400 text-sm mt-1'>Try adjusting your filters</p>
                            </div>
                        ) : (
                            <div className='grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5'>
                                {filterJobs.map((job) => (
                                    <motion.div
                                        key={job?._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <Job job={job} />
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Jobs
