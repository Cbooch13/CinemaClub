import React, {useState} from 'react';
import {  signInWithEmailAndPassword   } from 'firebase/auth';
import { auth } from '~/firebase';
import { NavLink, useNavigate } from 'react-router'
import { Toolbar } from "../toolbar"

const FILE_PATH = "../../data/ratings.csv"

const Ratings = () => {


    return (
    <>
    </>
    );
};
    
export function LoginPage() {
    return <Ratings />;
}