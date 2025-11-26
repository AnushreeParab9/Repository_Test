import { Box, Typography } from '@mui/material'
import { useDispatch, useSelector } from 'react-redux'
import { fetchSectorsNoAuthThunk, selectSectorsList } from '../../features/sectorsSlice'
import { useEffect } from 'react'
import { useParams } from 'react-router'
import PowerSectorVidyutReport from './PowerSectorVidyutReport'
import PowerSectorIEXReport from './PowerSectorIEXReport'

const ReportDataById = () => {
    const params = useParams()
    const { name } = params
    const dispatch = useDispatch()

    const sectorsList = useSelector(selectSectorsList)
    useEffect(() => {
        !sectorsList && dispatch(fetchSectorsNoAuthThunk())
    }, [sectorsList])

    // const sectorName = sectorsList?.find(f => f.id == id)?.name

    const renderReport = () => {
        switch (name) {
            case "power-sector-vidyut":
                return <PowerSectorVidyutReport />
            case "power-sector-iex":
                return <PowerSectorIEXReport />

            default:
                return (
                    <Box p={2}>
                        <Typography variant="h6" color="textSecondary">
                            No report available.
                        </Typography>
                    </Box>
                )
        }
    }

    return <>{renderReport()}</>
}

export default ReportDataById
