import { Toolbar } from "../toolbar";
import React, { useState, useEffect } from 'react';
import {  signOut } from "firebase/auth";
import { auth } from '../../firebase';
import { useNavigate } from 'react-router';
import { onAuthStateChanged } from "firebase/auth";


const Account = () => {
    const navigate = useNavigate();

    const handleLogout = () => {               
        signOut(auth).then(() => {
        // Sign-out successful.
            navigate("/");
            console.log("Signed out successfully");
            console.log(auth.currentUser);
        }).catch((error) => {
        // An error happened.
        });
    }

    useEffect(()=>{
        onAuthStateChanged(auth, (user) => {
            if (user) {
              // User is signed in, see docs for a list of available properties
              // https://firebase.google.com/docs/reference/js/firebase.User
              const uid = user.uid;
              // ...
              console.log("uid", uid)
            } else {
              // User is signed out
              // ...
              console.log("user is logged out")
              navigate("/signup")
            }
          });

    }, [])

    return (
        <>
            <Toolbar />
            <main className="flex flex-col items-center justify-center pb-4 ">
                <p>WIP Account Page
                </p>
                <div>
                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>
                

            </main>
        </>
    );
}

export function AccountPage() {
    return <Account />;    
}