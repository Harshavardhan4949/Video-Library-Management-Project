import { useState, useContext, createContext, useEffect } from 'react'
import axios from 'axios'

const AllVideosContext = createContext()

let AllVideosProvider = ({ children }) => {
    const [allVideosList, setAllVideosList] = useState([])
    const [toggleTab, setToggleTab] = useState("all")
    const [filteredVideosList, setFilteredVideosList] = useState([])
    const [searchQuery, setSearchQuery] = useState("")

    useEffect(() => {
        try {
            (async () => {
                const allVideosData = await axios.get('https://videoztron-server.vercel.app/api/home/allVideos')
                setAllVideosList([...allVideosData.data.allvideos])
            })()
        }
        catch (error) {
            console.log("Error : ", error)
        }
    }, [])

    useEffect(() => {
        let filtered = allVideosList;
        if (toggleTab !== "all") {
            filtered = filtered.filter(video => video.category === toggleTab);
        }
        if (searchQuery.trim() !== "") {
            filtered = filtered.filter(video =>
                video.title.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        setFilteredVideosList(filtered);
    }, [allVideosList, toggleTab, searchQuery]);

    return (
        <AllVideosContext.Provider value={{
            allVideosList,
            setAllVideosList,
            toggleTab,
            setToggleTab,
            filteredVideosList,
            searchQuery,
            setSearchQuery
        }}>
            {children}
        </AllVideosContext.Provider>
    )
}

let useAllVideos = () => useContext(AllVideosContext)

export { AllVideosProvider, useAllVideos }