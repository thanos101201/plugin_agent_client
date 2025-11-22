import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { Label } from 'reactstrap'

function PluginCode(props) {
    
    const [commandCode, setCommandCode] = useState("");
    const [deviceInfoApiClientCode, setdeviceInfoApiClientCode] = useState("");
    const [getSetCommandCode, setGetSetCommandCode] = useState("");

    const getProperties = (data) => {
        console.log(Object.keys(data))
        var properties = ""
        if(data !== null){
            var dataKeys = Object.keys(data);

            for(var k=0;k<dataKeys.length;k++){
                if(dataKeys[k] !== null && Object.keys(data[dataKeys[k]]).length >= 3){
                    for(var i=0;i<Object.keys(data[dataKeys[k]]).length;i++){
                        if(i===0)
                        {
                            properties = `${properties}, name of property is ${data[dataKeys[k]][0]}`;
                        }
                        else if(i===1)
                        {
                            properties = `${properties}. Command for the property is ${data[dataKeys[k]][1]},`;
                        }
                        else if(i===2)
                        {
                            properties = `${properties}. The response structure of the property is ${data[dataKeys[k]][2]}.`;
                        }
                    }
                }
            }
        }

        return properties;
    }
//Implement the api client class which instantiates the get command classes and invoke their ExecuteAsync method for fetching the device property values.
    useEffect(() => {
        console.log(`The property data from the csv is : ${Object.keys(props.pluginData.xlData)}`)
        const propertyData = getProperties(props.pluginData.xlData);
        console.log(`The properties data is : ${propertyData}`)
        const message = {
            "class_name": "command_code",
            "protocol_name": props.pluginData.protocol,
            "code": "",
            "model_type": "http_json", 
            "device_info_api_desc": props.pluginData.deviceInfoApiDesc,
            "command_desc":props.pluginData.commandDesc,
            "get_set_command_desc":`Implement property command classes. ${propertyData}`
        }

        axios.post("http://127.0.0.1:8000/start", message).then((resp) => {
            console.log(resp.data);
        })
        .catch(err => {
            alert(err.message);
        })
        console.log(props);
    }, [])
  return (
    <div className='container'>
        <div className='row d-flex'>
            <div className='col-3 col-md-12'>
                <Label>Protocol Name: </Label>
            </div>
            <div className='col-3 col-md-12'>
                <Label>{props.pluginData.protocol}</Label>
            </div>
        </div>
    </div>
  )
}

export default PluginCode