import React, { useState, useEffect } from 'react'
import { Form, FormGroup, Input, Label, Button } from 'reactstrap'
import XlReader from './XlReader';
import { useNavigate } from 'react-router-dom';

function PluginDetail(props) {
    const [ protocol, setProtocol ] = useState("");
    const [ commandDesc, setcommandDesc ] = useState("");
    const [ getSetCommandDesc, setgetSetCommandDesc ] = useState("");
    const [ deviceInfoApiDesc, setdeviceInfoApi ] = useState("");
    const [ getSetCommandDetailDesc, setGetSetCommandDetail ] = useState(null);
    const [xlData, setXLData] = useState({});

    var navigate = useNavigate();

    const handleFileChange = async (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;
      
        // ✅ Allowed MIME types
        const validTypes = [
          "application/vnd.ms-excel", // .xls
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
          "text/csv", // .csv
          "application/csv", // fallback for CSV
        ];
      
        // ✅ Allowed extensions (fallback if MIME type missing)
        const validExtensions = ["xls", "xlsx", "csv"];
        const fileExtension = selectedFile.name.split(".").pop().toLowerCase();
      
        // ✅ Validate
        if (
          !validTypes.includes(selectedFile.type) &&
          !validExtensions.includes(fileExtension)
        ) {
          alert("Please upload a valid Excel or CSV file (.xls, .xlsx, .csv)");
          return;
        }
      
        try {
          // ✅ Read file using your XlReader helper
          const data = await XlReader(selectedFile);
      
          console.log("Parsed data:", data);
          console.log(`The data is : ${data[1][0]}`);
          setXLData(data);
        } catch (err) {
          console.error("Error reading file:", err);
          alert("Error reading file. Please try again.");
        }
      };
      
      const createCode = () => {
        const pluginData = {
            protocol,
            commandDesc,
            deviceInfoApiDesc,
            xlData
        }
        console.log(`The data is : ${typeof(pluginData.xlData[0][1])}`);
        props.setPluginData(pluginData);
    
        navigate("/plugin");
      }

  return (
    <div className='container'>
        <div className='row d-flex'>
            <div className='col-12'>
                <Form>
                    <div className='row d-flex'>
                        <FormGroup>
                            <div className='col-3 col-md-12'>
                                <Label>Protocol : </Label>
                            </div>
                            <div className='col-9 col-md-12'>
                                <Input type='text' placeholder='Name of the protocol for communicating with the device.' onChange={(e) => setProtocol(e.target.value)} />
                            </div>
                        </FormGroup>
                    </div>
                    <div className='row d-flex'>
                        <FormGroup>
                            <div className='col-3 col-md-12'>
                                <Label>Command Class Description : </Label>
                            </div>
                            <div className='col-9 col-md-12'>
                                <Input type='text' placeholder='Description for the command class.' onChange={(e) => setcommandDesc(e.target.value)} />
                            </div>
                        </FormGroup>
                    </div>
                    <div className='row d-flex'>
                        <FormGroup>
                            <div className='col-3 col-md-12'>
                                <Label>Get/Set Command Classes Description : </Label>
                            </div>
                            <div className='col-9 col-md-12'>
                                <Input type='file' placeholder='Description for the get set command classes.' onChange={async (e) => await handleFileChange(e)} />
                            </div>
                        </FormGroup>
                    </div>
                    <div className='row d-flex'>
                        <FormGroup>
                            <div className='col-3 col-md-12'>
                                <Label>DeviceInfoApiClient Description : </Label>
                            </div>
                            <div className='col-9 col-md-12'>
                                <Input type='text' placeholder='Description for the DeviceInfoApiClient class.' onChange={(e) => setdeviceInfoApi(e.target.value)} />
                            </div>
                        </FormGroup>
                    </div>
                    <div className='row d-flex'>
                        <FormGroup>
                            <div className='col-3 col-md-12'>
                                <Button onClick={() => createCode()}>Create Code</Button>
                            </div>
                        </FormGroup>
                    </div>
                </Form>
            </div>
        </div>
    </div>
  )
}

export default PluginDetail